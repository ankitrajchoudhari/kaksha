import { DomainError } from "@/domain/errors";
import { requireCapability } from "@/domain/permissions";
import { makeReferralCode } from "@/domain/referrals";
import { signUpSchema, type SignUpInput } from "@/domain/sign-up";
import type { Id, Role, User } from "@/domain/types";
import { audit, find, nowIso, type Context } from "./context";
import { sendEmail } from "./email";
import { createEnrollment } from "./enrollment";
import { progressOf } from "./learning";
import { recordReferral } from "./referrals";
import { balanceFor } from "./wallet";

export function getMe(ctx: Context) {
  const { actor } = ctx;
  return { user: actor, balance: actor ? balanceFor(ctx, actor.id) : 0 };
}

export function signUp(ctx: Context, input: SignUpInput & { referral?: string }) {
  const { name, email } = signUpSchema.parse(input);
  if (ctx.db.users.some((user) => user.email === email)) {
    throw new DomainError("invalid", "There's already an account with this email. Log in instead.");
  }
  const user: User = {
    id: ctx.newId("usr"),
    name,
    certificateName: name,
    email,
    emailVerified: false,
    phone: "",
    whatsappConsent: false,
    roles: ["learner"],
    active: true,
    referralCode: makeReferralCode(name, (code) => ctx.db.users.some((row) => row.referralCode === code)),
    createdAt: nowIso(ctx),
  };
  ctx.db.users.push(user);
  recordReferral(ctx, user, input.referral ?? "");
  sendEmail(ctx, { to: email, template: "welcome", values: { name, url: `${ctx.appUrl}/login?verify=${user.id}` } });
  claimInvitations(ctx, user);
  return { userId: user.id };
}

/** Free places given to an email before the person had an account. */
function claimInvitations(ctx: Context, user: User) {
  for (const grant of ctx.db.complimentaryGrants) {
    if (grant.claimedAt || grant.email !== user.email) continue;
    grant.claimedAt = nowIso(ctx);
    createEnrollment(ctx, { user, courseId: grant.courseId, source: "complimentary", price: 0 });
  }
}

export function findAccount(ctx: Context, input: { email: string }) {
  const user = ctx.db.users.find((row) => row.email === input.email.trim().toLowerCase());
  if (!user) throw new DomainError("not_found", "No account uses this email address.");
  if (!user.active) throw new DomainError("forbidden", "This account has been deactivated. Contact support.");
  return { userId: user.id, roles: user.roles };
}

export function updateProfile(
  ctx: Context,
  input: Pick<User, "name" | "certificateName" | "phone" | "whatsappConsent">,
) {
  const user = requireCapability(ctx.actor, "learn");
  if (!input.name.trim() || !input.certificateName.trim()) throw new DomainError("invalid", "Your name can't be empty.");
  Object.assign(find(ctx.db.users, user.id, "account"), input);
}

export function listUsers(ctx: Context, input: { search: string }) {
  requireCapability(ctx.actor, "support_learners");
  const needle = input.search.trim().toLowerCase();
  return ctx.db.users
    .filter((user) => !needle || `${user.name} ${user.email}`.toLowerCase().includes(needle))
    .map((user) => ({
      ...user,
      balance: balanceFor(ctx, user.id),
      enrollments: ctx.db.enrollments.filter((row) => row.userId === user.id && row.status === "active").length,
    }));
}

/** One person's whole record, for the admin's user page. */
export function getUserDetail(ctx: Context, input: { userId: Id }) {
  requireCapability(ctx.actor, "support_learners");
  const user = find(ctx.db.users, input.userId, "account");
  const mine = <Row extends { userId: Id | null }>(rows: Row[]) => rows.filter((row) => row.userId === user.id);
  return {
    user,
    balance: balanceFor(ctx, user.id),
    courses: mine(ctx.db.enrollments)
      .filter((row) => row.status === "active")
      .map((row) => ({ id: row.courseId, title: find(ctx.db.courses, row.courseId, "course").title, coins: row.coinsCharged, since: row.createdAt, progress: progressOf(ctx, user.id, row.courseId) })),
    payments: mine(ctx.db.payments).map(({ id, amountInr, method, status, createdAt }) => ({ id, amountInr, method, status, createdAt })),
    certificates: mine(ctx.db.certificates).map(({ publicCode, status, issuedAt }) => ({ publicCode, status, issuedAt })),
  };
}

export function setUserAccess(ctx: Context, input: { userId: Id; roles: Role[]; active: boolean }) {
  const admin = requireCapability(ctx.actor, "manage_settings");
  if (input.userId === admin.id) throw new DomainError("invalid", "You can't change your own access.");
  const user = find(ctx.db.users, input.userId, "account");
  if (input.roles.length === 0) throw new DomainError("invalid", "Choose at least one role.");
  user.roles = input.roles;
  user.active = input.active;
  audit(ctx, "Changed access", user.email, `${input.roles.join(", ")}${input.active ? "" : ", deactivated"}`);
}
