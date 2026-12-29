import { DomainError } from "@/domain/errors";
import type { SiteError } from "@/domain/site-errors";
import type * as T from "@/domain/types";

/** Every table the platform reads and writes. Mirrors the data model in the design document. */
export interface Database {
  users: T.User[];
  courses: T.Course[];
  sessions: T.Session[];
  recordings: T.Recording[];
  enrollments: T.Enrollment[];
  walletTransactions: T.WalletTransaction[];
  payments: T.Payment[];
  invoices: T.Invoice[];
  joinPasses: T.JoinPass[];
  attendance: T.Attendance[];
  certificates: T.Certificate[];
  partners: T.Partner[];
  partnerLinks: T.PartnerLink[];
  complimentaryGrants: T.ComplimentaryGrant[];
  emailLog: T.EmailLogEntry[];
  auditLog: T.AuditEntry[];
  promotions: T.Promotion[];
  feedback: T.Feedback[];
  budgets: T.CourseBudget[];
  coupons: T.Coupon[];
  referrals: T.Referral[];
  siteErrors: SiteError[];
  settings: T.Settings;
  emailTemplates: Record<T.EmailTemplateId, T.EmailTemplate>;
}

/** Outside systems. Each one has a stand-in for the demo and a real one on the server. */
export interface MeetLinkProvider {
  createLink(session: T.Session): Promise<string>;
}
export interface ChannelAnnouncer {
  announce(course: T.Course): Promise<void>;
}
export interface Ports {
  meet: MeetLinkProvider;
  announcers: ChannelAnnouncer[];
}

export interface Context {
  db: Database;
  actor: T.User | null;
  now: number;
  appUrl: string;
  ports: Ports;
  newId(prefix: string): string;
}

export const nowIso = (ctx: Context) => new Date(ctx.now).toISOString();

export function find<Row extends { id: string }>(rows: Row[], id: string, what: string): Row {
  const row = rows.find((candidate) => candidate.id === id);
  if (!row) throw new DomainError("not_found", `We couldn't find that ${what}.`);
  return row;
}

export function audit(ctx: Context, action: string, entity: string, detail: string) {
  ctx.db.auditLog.unshift({
    id: ctx.newId("aud"),
    actorId: ctx.actor?.id ?? "system",
    action,
    entity,
    detail,
    createdAt: nowIso(ctx),
  });
}
