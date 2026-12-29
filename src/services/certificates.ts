import { randomCode, tidyCode } from "@/domain/codes";
import { DomainError } from "@/domain/errors";
import { requireCapability } from "@/domain/permissions";
import type { Certificate, Id, User } from "@/domain/types";
import { instructorNames, sessionsOf, toSummary } from "./catalog";
import { audit, find, nowIso, type Context } from "./context";
import { sendEmail } from "./email";
import { enrollmentOf } from "./enrollment";

/** Everything printed on a certificate, and nothing else about the learner. */
function toPublicView(ctx: Context, certificate: Certificate) {
  const course = find(ctx.db.courses, certificate.courseId, "course");
  const sessions = sessionsOf(ctx, course.id);
  return {
    publicCode: certificate.publicCode,
    status: certificate.status,
    revokedAt: certificate.revokedAt,
    namePrinted: certificate.namePrinted,
    cpeCredits: certificate.cpeCredits,
    totalHours: certificate.totalHours,
    issuedAt: certificate.issuedAt,
    courseTitle: course.title,
    courseSlug: course.slug,
    category: course.category,
    instructors: instructorNames(ctx, course),
    startsAt: sessions[0]?.startsAt ?? certificate.issuedAt,
    endsAt: sessions.at(-1)?.endsAt ?? certificate.issuedAt,
    organisation: ctx.db.settings.organisationName,
    verifyUrl: `${ctx.appUrl}/verify/${certificate.publicCode}`,
  };
}
export type CertificateView = ReturnType<typeof toPublicView>;

export function verifyCertificate(ctx: Context, input: { code: string }): CertificateView | null {
  const certificate = ctx.db.certificates.find((row) => row.publicCode === tidyCode(input.code).replaceAll("/", "-"));
  return certificate ? toPublicView(ctx, certificate) : null;
}

export function listMyCertificates(ctx: Context) {
  const user = requireCapability(ctx.actor, "learn");
  return ctx.db.certificates.filter((row) => row.userId === user.id).map((row) => toPublicView(ctx, row));
}

/** DT-2026-7K3M9Q. Random, so nobody can walk through other people's certificates by counting up. */
function newCertificateCode(ctx: Context) {
  for (;;) {
    const code = `DT-${new Date(ctx.now).getUTCFullYear()}-${randomCode(6)}`;
    if (!ctx.db.certificates.some((row) => row.publicCode === code)) return code;
  }
}

export function issueCertificate(ctx: Context, user: User, courseId: Id) {
  const course = find(ctx.db.courses, courseId, "course");
  const certificate: Certificate = {
    id: ctx.newId("crt"),
    publicCode: newCertificateCode(ctx),
    userId: user.id,
    courseId,
    namePrinted: user.certificateName,
    cpeCredits: course.cpeCredits,
    totalHours: toSummary(ctx, course).totalHours,
    issuedAt: nowIso(ctx),
    status: "valid",
    revokedAt: null,
    revokeReason: "",
  };
  ctx.db.certificates.push(certificate);
  sendEmail(ctx, {
    to: user.email,
    template: "certificate_issued",
    values: {
      name: user.name,
      course: course.title,
      credits: certificate.cpeCredits,
      url: `${ctx.appUrl}/verify/${certificate.publicCode}`,
    },
  });
  return certificate;
}

export function listCertificates(ctx: Context) {
  requireCapability(ctx.actor, "support_learners");
  return ctx.db.certificates
    .map((row) => ({ ...toPublicView(ctx, row), id: row.id, revokeReason: row.revokeReason }))
    .toReversed();
}

export function revokeCertificate(ctx: Context, input: { id: Id; reason: string }) {
  requireCapability(ctx.actor, "manage_certificates");
  if (!input.reason.trim()) throw new DomainError("invalid", "Give a reason for revoking this certificate.");
  const certificate = find(ctx.db.certificates, input.id, "certificate");
  Object.assign(certificate, { status: "revoked", revokedAt: nowIso(ctx), revokeReason: input.reason });
  audit(ctx, "Revoked certificate", certificate.publicCode, input.reason);
}

/** For a learner who missed the threshold for a good reason. */
export function issueManually(ctx: Context, input: { email: string; courseId: Id; reason: string }) {
  requireCapability(ctx.actor, "manage_certificates");
  if (!input.reason.trim()) throw new DomainError("invalid", "Give a reason for issuing this by hand.");
  const user = ctx.db.users.find((row) => row.email === input.email.trim().toLowerCase());
  if (!user || !enrollmentOf(ctx, user.id, input.courseId)) {
    throw new DomainError("invalid", "This person isn't enrolled in that workshop.");
  }
  if (ctx.db.certificates.some((row) => row.userId === user.id && row.courseId === input.courseId && row.status === "valid")) {
    throw new DomainError("invalid", "This learner already has a valid certificate for the workshop.");
  }
  const certificate = issueCertificate(ctx, user, input.courseId);
  audit(ctx, "Issued certificate", certificate.publicCode, input.reason);
  return { publicCode: certificate.publicCode };
}
