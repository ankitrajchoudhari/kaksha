import { tidyCode } from "@/domain/codes";
import { DomainError } from "@/domain/errors";
import { requireCapability } from "@/domain/permissions";
import { referralRewards } from "@/domain/referrals";
import type { Course, Enrollment, User } from "@/domain/types";
import { nowIso, type Context } from "./context";
import { postToLedger } from "./wallet";

const nameOf = (ctx: Context, userId: string) => ctx.db.users.find((user) => user.id === userId)?.name ?? "Removed account";

/** Joins a new account to the person whose code it used. Coins only move when the friend pays for a workshop. */
export function recordReferral(ctx: Context, friend: User, typed: string) {
  const code = tidyCode(typed);
  if (!code) return;
  const referrer = ctx.db.users.find((user) => user.referralCode === code && user.active);
  if (!referrer) throw new DomainError("invalid", "We don't recognise this referral code. Check it, or leave it empty.");
  ctx.db.referrals.push({ id: ctx.newId("ref"), referrerId: referrer.id, friendId: friend.id, createdAt: nowIso(ctx), rewardedAt: null, courseId: null, referrerCoins: 0, friendCoins: 0 });
}

/** Once per friend, for the first workshop that costs enough. Returns the friend's coins, or 0. */
export function rewardReferral(ctx: Context, enrollment: Enrollment, course: Course): number {
  const referral = ctx.db.referrals.find((row) => row.friendId === enrollment.userId && row.rewardedAt === null);
  const { referrer, friend, minimumPrice } = referralRewards(ctx.db.settings);
  if (!referral || enrollment.coinsCharged < minimumPrice || enrollment.coinsCharged === 0) return 0;
  Object.assign(referral, { rewardedAt: nowIso(ctx), courseId: course.id, referrerCoins: referrer, friendCoins: friend });
  const friendName = nameOf(ctx, referral.friendId).split(" ")[0];
  if (friend > 0) postToLedger(ctx, { userId: referral.friendId, type: "referral", coins: friend, referenceId: referral.id, note: "Welcome coins from a friend's invite" });
  if (referrer > 0) postToLedger(ctx, { userId: referral.referrerId, type: "referral", coins: referrer, referenceId: referral.id, note: `${friendName} joined a workshop with your code` });
  return friend;
}

/** The person's own code, and how their invites are doing. Friends appear by first name only. */
export function getMyReferrals(ctx: Context) {
  const user = requireCapability(ctx.actor, "learn");
  const mine = ctx.db.referrals.filter((row) => row.referrerId === user.id);
  const code = user.referralCode ?? "";
  return {
    code,
    url: `${ctx.appUrl}/signup?ref=${code}`,
    earned: mine.reduce((sum, row) => sum + row.referrerCoins, 0),
    friends: mine.toReversed().map((row) => ({ id: row.id, name: nameOf(ctx, row.friendId).split(" ")[0]!, joinedAt: row.createdAt, coins: row.rewardedAt ? row.referrerCoins : null })),
  };
}

export function listReferrals(ctx: Context) {
  requireCapability(ctx.actor, "manage_promotions");
  const email = (id: string) => ctx.db.users.find((user) => user.id === id)?.email ?? "";
  return ctx.db.referrals.toReversed().map((row) => ({
    ...row,
    referrer: nameOf(ctx, row.referrerId),
    referrerEmail: email(row.referrerId),
    code: ctx.db.users.find((user) => user.id === row.referrerId)?.referralCode ?? "",
    friend: nameOf(ctx, row.friendId),
    friendEmail: email(row.friendId),
    course: row.courseId ? (ctx.db.courses.find((course) => course.id === row.courseId)?.title ?? null) : null,
  }));
}
