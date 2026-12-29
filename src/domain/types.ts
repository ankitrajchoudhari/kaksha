/**
 * The vocabulary of the platform. Every layer speaks in these types.
 * Dates are ISO strings in UTC; they are only turned into IST for display.
 */

export type Id = string;
export type IsoDate = string;

export type Role = "learner" | "instructor" | "support" | "admin";

export interface User {
  id: Id;
  name: string;
  certificateName: string;
  email: string;
  emailVerified: boolean;
  phone: string;
  whatsappConsent: boolean;
  roles: Role[];
  active: boolean;
  /** What this person shares with friends. */
  referralCode?: string;
  createdAt: IsoDate;
}

export type CourseStatus =
  | "draft"
  | "submitted"
  | "changes_requested"
  | "approved"
  | "rejected"
  | "completed"
  | "archived";

export type CategoryId = "security" | "data" | "ai" | "cloud" | "finance" | "leadership";
export type Level = "Beginner" | "Intermediate" | "Advanced";

export interface CourseModule {
  id: Id;
  title: string;
  topics: string[];
}

export interface CourseLink {
  id: Id;
  label: string;
  url: string;
  visibility: "enrolled" | "public";
}

/** The part of a course an instructor writes. */
export interface CourseContent {
  title: string;
  summary: string;
  description: string;
  category: CategoryId;
  level: Level;
  language: string;
  prerequisites: string;
  modules: CourseModule[];
  instructorIds: Id[];
  priceCoins: number;
  cpeCredits: number;
  startDate: string; // YYYY-MM-DD in IST
  endDate: string;
  maxSeats: number | null;
  whatsappGroupLink: string;
  links: CourseLink[];
  /** The course's own picture. Without one, its subject's picture is shown. */
  coverUrl?: string | null;
  /** For search engines and shared links. Empty means the title and the short description. */
  seoTitle?: string;
  seoDescription?: string;
}

export interface Course extends CourseContent {
  id: Id;
  slug: string;
  status: CourseStatus;
  reviewComment: string;
  createdBy: Id;
  approvedAt: IsoDate | null;
  submittedAt: IsoDate | null;
}

export interface Session {
  id: Id;
  courseId: Id;
  title: string;
  startsAt: IsoDate;
  endsAt: IsoDate;
  /** Never sent to learners. They only ever get a personal Join link. */
  meetLink: string;
}

export interface Recording {
  id: Id;
  sessionId: Id;
  status: "processing" | "ready" | "expired";
  availableUntil: IsoDate;
  expiryNoticeSent: boolean;
  createdAt: IsoDate;
}

export type EnrollmentSource = "paid" | "partner" | "complimentary";

export interface Enrollment {
  id: Id;
  userId: Id;
  courseId: Id;
  source: EnrollmentSource;
  listPriceCoins: number;
  coinsCharged: number;
  partnerLinkId: Id | null;
  couponId?: Id | null;
  status: "active" | "cancelled";
  createdAt: IsoDate;
}

export type WalletTransactionType = "recharge" | "purchase" | "refund" | "adjustment" | "referral";

export interface WalletTransaction {
  id: Id;
  userId: Id;
  type: WalletTransactionType;
  /** Positive when coins come in, negative when they go out. */
  coins: number;
  balanceAfter: number;
  referenceId: Id | null;
  note: string;
  createdBy: Id;
  createdAt: IsoDate;
}

export interface Payment {
  id: Id;
  userId: Id;
  amountInr: number;
  gatewayOrderId: string;
  gatewayPaymentId: string | null;
  method: string;
  status: "created" | "captured" | "failed";
  createdAt: IsoDate;
}

export interface Invoice {
  id: Id;
  number: string;
  userId: Id;
  paymentId: Id;
  amountInr: number;
  coins: number;
  issuedAt: IsoDate;
}

export interface JoinPass {
  token: string;
  sessionId: Id;
  userId: Id;
}

export interface Attendance {
  sessionId: Id;
  userId: Id;
  firstJoinedAt: IsoDate;
  joinCount: number;
}

export interface Certificate {
  id: Id;
  publicCode: string;
  userId: Id;
  courseId: Id;
  /** Copied at issue time, so later edits never change an issued certificate. */
  namePrinted: string;
  cpeCredits: number;
  totalHours: number;
  issuedAt: IsoDate;
  status: "valid" | "revoked";
  revokedAt: IsoDate | null;
  revokeReason: string;
}

export interface Partner {
  id: Id;
  name: string;
  email: string;
  createdAt: IsoDate;
}

export interface PartnerLink {
  id: Id;
  partnerId: Id;
  courseId: Id;
  code: string;
  discountPercent: number;
  expiresAt: IsoDate | null;
  maxUses: number | null;
  usesCount: number;
  active: boolean;
  createdAt: IsoDate;
}

export interface ComplimentaryGrant {
  id: Id;
  email: string;
  courseId: Id;
  reason: string;
  grantedBy: Id;
  /** Null until the invited person signs up. */
  claimedAt: IsoDate | null;
  createdAt: IsoDate;
}

export interface EmailLogEntry {
  id: Id;
  to: string;
  template: EmailTemplateId;
  subject: string;
  body: string;
  /** Stops the same reminder going out twice. */
  dedupeKey: string | null;
  sentAt: IsoDate;
}

export type EmailTemplateId =
  | "welcome"
  | "recharge_succeeded"
  | "recharge_failed"
  | "enrolled"
  | "session_reminder"
  | "recording_added"
  | "recording_expiring"
  | "certificate_issued"
  | "course_submitted"
  | "course_decision"
  | "complimentary_invite"
  | "partner_link_used";

export interface EmailTemplate {
  subject: string;
  body: string;
}

/** What a learner says after a workshop. It is on the site only while `publishedAt` is set. */
export interface Feedback {
  id: Id;
  /** Null when someone gave it to us outside the site. */
  userId: Id | null;
  courseId: Id | null;
  name: string;
  stars: number;
  text: string;
  /** The person agreed that we may show it with their name. */
  mayPublish: boolean;
  publishedAt: IsoDate | null;
  createdAt: IsoDate;
}

/** A discount an admin gives, on one workshop or on all of them. */
export interface Coupon {
  id: Id;
  code: string;
  /** Null means every workshop. */
  courseId: Id | null;
  kind: "percent" | "coins";
  amount: number;
  /** On: everyone sees the lower price. Off: only someone who types the code gets it. */
  showOnSite: boolean;
  expiresAt: IsoDate | null;
  maxUses: number | null;
  usesCount: number;
  active: boolean;
  createdAt: IsoDate;
}

/** One friend who signed up with someone's code. Each account can be a friend once. */
export interface Referral {
  id: Id;
  referrerId: Id;
  friendId: Id;
  createdAt: IsoDate;
  /** Set when the friend's first paid workshop gave both their coins. */
  rewardedAt: IsoDate | null;
  courseId: Id | null;
  referrerCoins: number;
  friendCoins: number;
}

export interface BudgetItem {
  label: string;
  amountInr: number;
}

/** What a workshop may cost and has cost. Kept apart from the course, so it can never slip into a public answer. */
export interface CourseBudget {
  courseId: Id;
  plannedInr: number;
  items: BudgetItem[];
}

export interface AuditEntry {
  id: Id;
  actorId: Id;
  action: string;
  entity: string;
  detail: string;
  createdAt: IsoDate;
}

/** Everything Jai can change without a developer. Defaults live in config/default-settings. */
export interface Settings {
  organisationName: string;
  organisationAddress: string;
  organisationContact: string;
  invoicePrefix: string;
  rechargeAmountInr: number;
  coinsPerRecharge: number;
  recordingRetentionDays: number;
  participationThresholdPercent: number;
  joinWindowMinutesBefore: number;
  certificateDelayHours: number;
  cpeCreditsPerHour: number;
  reminderHoursBefore: number[];
  partnerDiscountPercent: number;
  partnerCodeMemoryDays: number;
  /** Coins for the person who invited, and for the friend who came. */
  referralReferrerCoins: number;
  referralFriendCoins: number;
  meetLinkMode: "google_calendar" | "manual";
}

/** Where a promotion shows. Each place shows its live promotions as a carousel. */
export type PromotionPlacement = "home" | "dashboard" | "courses";
/** picture: a finished banner, made elsewhere. campaign: headline and offer boxes. course: one course, its picture and price. announcement: one line of news. */
export type PromotionStyle = "picture" | "campaign" | "course" | "announcement";
/** Where the button stands on a finished picture. */
export type ButtonSide = "left" | "middle" | "right";
/** The two slides the home page comes with. Their drawing is in the code, their words and button belong to the admin. */
export type BuiltInSlide = "offer" | "workshop";
/** A named colour scheme. The colours themselves live in config/promotions. */
export type PromotionTheme = "gradient" | "night" | "paper" | "coin" | LegacyPromotionTheme;
/** Names from earlier designs. Saved promotions still carry them; config/promotions says how they look now. */
export type LegacyPromotionTheme = "graphite" | "terracotta" | "ivory" | "dusk" | "blackboard" | "chalk";

export interface PromotionOffer {
  title: string;
  note: string;
}

/** An advertisement an admin writes and schedules. Nothing about it is in the code. */
export interface Promotion {
  id: Id;
  placement: PromotionPlacement;
  style: PromotionStyle;
  theme: PromotionTheme;
  eyebrow: string;
  headline: string;
  body: string;
  ctaLabel: string;
  /** Where the button goes. A course promotion links to its course when this is empty. */
  href: string;
  courseId: Id | null;
  imageUrl: string | null;
  /** Another cut of the picture for phones, only for the "picture" style. */
  phoneImageUrl?: string | null;
  buttonSide?: ButtonSide;
  /** Set on the two slides the home page comes with. They can be changed and switched off, not deleted. */
  builtIn?: BuiltInSlide;
  offers: PromotionOffer[];
  startsAt: IsoDate | null;
  endsAt: IsoDate | null;
  active: boolean;
  /** Higher shows first. */
  priority: number;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}
