import { DEFAULT_EMAIL_TEMPLATES } from "@/config/email-templates";
import { DEFAULT_SETTINGS } from "@/config/default-settings";
import { BUILT_IN_SLIDES } from "@/config/promotions";
import { generateSchedule, totalHours, type SessionSlot } from "@/domain/schedule";
import { DAY, HOUR, istDate, MINUTE, ms } from "@/domain/time";
import type { Course, Feedback, Promotion, Role, User } from "@/domain/types";
import type { Context, Database } from "@/services/context";
import { enroll, grantComplimentary } from "@/services/enrollment";
import { runDueJobs } from "@/services/jobs";
import { settlePayment, startRecharge } from "@/services/wallet";
import { SAMPLE_COURSES, type SampleCourse } from "./courses";

const CLASS_HOURS = 2;

const PEOPLE: { key: string; name: string; email: string; roles: Role[] }[] = [
  { key: "meera", name: "Meera Krishnan", email: "learner@kaksha.demo", roles: ["learner"] },
  { key: "arjun", name: "Arjun Patil", email: "arjun@kaksha.demo", roles: ["learner"] },
  { key: "nasreen", name: "Nasreen Shaikh", email: "nasreen@kaksha.demo", roles: ["learner"] },
  { key: "tenzin", name: "Tenzin Dorjee", email: "tenzin@kaksha.demo", roles: ["learner"] },
  { key: "kabir", name: "Kabir Sethi", email: "instructor@kaksha.demo", roles: ["instructor", "learner"] },
  { key: "fatima", name: "Fatima Ansari", email: "fatima@kaksha.demo", roles: ["instructor", "learner"] },
  { key: "leela", name: "Leela Menon", email: "leela@kaksha.demo", roles: ["instructor"] },
  { key: "jai", name: "Jai", email: "admin@kaksha.demo", roles: ["admin"] },
  { key: "ria", name: "Ria Thomas", email: "support@kaksha.demo", roles: ["support"] },
];

/** The Saturday on or after today, as a UTC-midnight number that stands for the IST date. */
function comingSaturday(now: number) {
  const today = Date.parse(`${istDate(new Date(now).toISOString())}T00:00:00Z`);
  return today + ((6 - new Date(today).getUTCDay() + 7) % 7) * DAY;
}

const toDate = (value: number) => new Date(value).toISOString().slice(0, 10);

function slotsFor(sample: SampleCourse, now: number): SessionSlot[] {
  // Upcoming courses never start today, so "next weekend" stays true all day.
  const base = comingSaturday(now) + (sample.startsInWeeks >= 0 ? 7 * DAY : 0);
  const start = base + sample.startsInWeeks * 7 * DAY;
  const slots = generateSchedule({
    startDate: toDate(start),
    endDate: toDate(start + (sample.weekends - 1) * 7 * DAY + DAY),
    time: sample.time,
    durationHours: CLASS_HOURS,
  });
  if (sample.startsInWeeks !== -3) return slots;
  // The running course swaps its nearest class for one that is on right now.
  const past = slots.filter((slot) => ms(slot.endsAt) < now - DAY);
  const future = slots.filter((slot) => ms(slot.startsAt) > now + DAY);
  const live = { startsAt: new Date(now - 20 * MINUTE).toISOString(), endsAt: new Date(now + 100 * MINUTE).toISOString() };
  return [...past, live, ...future];
}

/** Class titles come from the syllabus, so the timetable reads like the course. */
function titlesFor(sample: SampleCourse, count: number) {
  const topics = sample.modules.flatMap(([title, ...rest]) => [title, ...rest]);
  return Array.from({ length: count }, (_, i) => topics[Math.floor((i * topics.length) / count)] ?? sample.title);
}

export function createSeed(now: number): Database {
  let counter = 0;
  const newId = (prefix: string) => `${prefix}_${(counter += 1).toString(36).padStart(5, "0")}`;
  const at = (offset: number) => new Date(now + offset).toISOString();

  const db: Database = {
    users: PEOPLE.map(({ key, ...person }): User => ({
      ...person,
      id: `usr_${key}`,
      certificateName: person.name,
      emailVerified: true,
      phone: "",
      whatsappConsent: false,
      active: true,
      createdAt: at(-90 * DAY),
    })),
    courses: [],
    sessions: [],
    recordings: [],
    enrollments: [],
    walletTransactions: [],
    payments: [],
    invoices: [],
    joinPasses: [],
    attendance: [],
    certificates: [],
    partners: [],
    partnerLinks: [],
    complimentaryGrants: [],
    emailLog: [],
    auditLog: [],
    promotions: [],
    feedback: seedFeedback(now),
    budgets: [],
    coupons: [],
    referrals: [],
    siteErrors: [],
    settings: structuredClone(DEFAULT_SETTINGS),
    emailTemplates: structuredClone(DEFAULT_EMAIL_TEMPLATES),
  };

  for (const sample of SAMPLE_COURSES) {
    const id = newId("crs");
    const slots = slotsFor(sample, now);
    const titles = titlesFor(sample, slots.length);
    db.courses.push({
      id,
      slug: sample.slug,
      title: sample.title,
      summary: sample.summary,
      description: sample.description,
      category: sample.category,
      level: sample.level,
      language: sample.language,
      prerequisites: sample.prerequisites,
      priceCoins: sample.priceCoins,
      cpeCredits: totalHours(slots) * DEFAULT_SETTINGS.cpeCreditsPerHour,
      maxSeats: sample.maxSeats,
      status: sample.status,
      startDate: istDate(slots[0]!.startsAt),
      endDate: istDate(slots.at(-1)!.startsAt),
      instructorIds: sample.instructors.map((key) => `usr_${key}`),
      createdBy: `usr_${sample.instructors[0]}`,
      approvedAt: sample.status === "approved" ? at(-60 * DAY) : null,
      submittedAt: at(sample.status === "submitted" ? -5 * HOUR : -62 * DAY),
      reviewComment: "",
      whatsappGroupLink: "",
      links: [{ id: newId("lnk"), label: "Class notes and slides", url: "https://example.com/notes", visibility: "enrolled" }],
      modules: sample.modules.map(([title, ...topics]) => ({ id: newId("mod"), title, topics })),
    });
    slots.forEach((slot, index) => {
      const sessionId = newId("ses");
      db.sessions.push({ ...slot, id: sessionId, courseId: id, title: titles[index]!, meetLink: `https://meet.example.com/${sessionId}` });
    });
  }

  // History is played through the same services the site uses, with the clock wound back.
  const as = (key: string, offset: number): Context => ({
    db,
    actor: db.users.find((user) => user.id === `usr_${key}`) ?? null,
    now: now + offset,
    appUrl: "https://kaksha.example",
    ports: { meet: { createLink: async () => "" }, announcers: [] },
    newId,
  });
  const courseId = (slug: string) => db.courses.find((course) => course.slug === slug)!.id;
  const recharge = (key: string, offset: number, method: string) => {
    const { orderId } = startRecharge(as(key, offset));
    settlePayment(as(key, offset), { orderId, gatewayPaymentId: newId("rzp"), method, outcome: "captured" });
  };
  const join = (key: string, slug: string, offset: number, code = "") => {
    const name = PEOPLE.find((person) => person.key === key)!.name;
    enroll(as(key, offset), { courseId: courseId(slug), code, certificateName: name });
  };
  const attend = (key: string, slug: string, count: number) => {
    const done = db.sessions.filter((row) => row.courseId === courseId(slug) && ms(row.endsAt) < now);
    for (const session of done.slice(0, count)) {
      const joinedAt = new Date(ms(session.startsAt) + 3 * MINUTE).toISOString();
      db.attendance.push({ sessionId: session.id, userId: `usr_${key}`, firstJoinedAt: joinedAt, joinCount: 1 });
    }
  };

  db.partners.push({ id: "ptn_demo", name: "Pune Security Meetup", email: "partner@example.com", createdAt: at(-60 * DAY) });
  for (const [slug, code] of [
    ["threat-modelling-for-web-teams", "PTR-7K3M9Q"],
    ["sql-for-people-who-report-numbers", "PTR-4XW8HB"],
  ] as const) {
    db.partnerLinks.push({
      id: newId("lnk"), partnerId: "ptn_demo", courseId: courseId(slug), code, discountPercent: 10,
      expiresAt: null, maxUses: null, usesCount: 0, active: true, createdAt: at(-60 * DAY),
    });
  }

  const audit = "internal-audit-for-iso-27001";
  const threats = "threat-modelling-for-web-teams";
  const sql = "sql-for-people-who-report-numbers";
  recharge("meera", -52 * DAY, "UPI");
  recharge("arjun", -51 * DAY, "Card");
  recharge("nasreen", -30 * DAY, "UPI");
  recharge("tenzin", -2 * HOUR, "Net banking");
  join("meera", audit, -52 * DAY);
  join("arjun", audit, -51 * DAY);
  join("meera", threats, -24 * DAY);
  join("arjun", threats, -24 * DAY);
  join("nasreen", threats, -23 * DAY, "PTR-7K3M9Q");
  join("nasreen", sql, -3 * DAY);
  join("tenzin", sql, -HOUR, "PTR-4XW8HB");
  grantComplimentary(as("jai", -20 * DAY), { emails: ["tenzin@kaksha.demo"], courseId: courseId(threats), reason: "Conference speaker" });

  attend("meera", audit, 6);
  attend("arjun", audit, 5);
  attend("meera", threats, 5);
  attend("arjun", threats, 3);
  attend("nasreen", threats, 4);

  for (const session of db.sessions) {
    if (session.courseId !== courseId(threats) || ms(session.endsAt) > now) continue;
    db.recordings.push({
      id: newId("rec"), sessionId: session.id, status: "ready", expiryNoticeSent: false,
      availableUntil: new Date(ms(session.startsAt) + DEFAULT_SETTINGS.recordingRetentionDays * DAY).toISOString(),
      createdAt: new Date(ms(session.endsAt) + 2 * HOUR).toISOString(),
    });
  }

  // Once when the finished course issued its certificates, and once for today.
  const auditEnd = Math.max(...db.sessions.filter((row) => row.courseId === courseId(audit)).map((row) => ms(row.endsAt)));
  const issueAt = auditEnd + DEFAULT_SETTINGS.certificateDelayHours * HOUR;
  runDueJobs({ ...as("jai", issueAt - now), actor: null });
  runDueJobs({ ...as("jai", 0), actor: null });
  db.promotions = seedPromotions(db, now);
  return db;
}

/** What the first three learners told us, in their own words. Everything after this comes from the feedback form. */
export const seedFeedback = (now: number): Feedback[] =>
  [
    ["ankit", "Ankit", "Very nice"],
    ["aryan", "Aryan", "Very satisfied"],
    ["pooja", "Pooja", "Very useful"],
  ].map(([key, name, text], at) => {
    const stamp = new Date(now - (at + 1) * HOUR).toISOString();
    return { id: `fbk_${key}`, userId: null, courseId: null, name: name!, stars: 5, text: text!, mayPublish: true, publishedAt: stamp, createdAt: stamp };
  });

/** The home page's own two slides, as rows an admin can change. */
export const builtInSlides = (now: number): Promotion[] => {
  const stamp = new Date(now).toISOString();
  return BUILT_IN_SLIDES.map(({ name: _name, ...slide }) => ({
    ...slide,
    placement: "home",
    style: "campaign",
    theme: "paper",
    eyebrow: "",
    courseId: null,
    imageUrl: null,
    offers: [],
    startsAt: null,
    endsAt: null,
    active: true,
    createdAt: stamp,
    updatedAt: stamp,
  }));
};

/**
 * Sample promotions, built from the sample courses so their names and dates always match.
 * In the real product an admin writes these; nothing here is shown unless the seed is used.
 */
export function seedPromotions(db: Database, now: number): Promotion[] {
  const stamp = new Date(now).toISOString();
  const upcoming = db.courses
    .filter((course) => course.status === "approved")
    .map((course) => ({ course, startsAt: db.sessions.filter((row) => row.courseId === course.id).map((row) => row.startsAt).sort()[0] }))
    .filter((row): row is { course: Course; startsAt: string } => row.startsAt !== undefined && ms(row.startsAt) > now)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  // The two courses that start last get a slide each, so the three slides never repeat a course.
  const [spotlight, second] = [upcoming.at(-1)?.course ?? db.courses[0], upcoming.at(-2)?.course ?? db.courses[1]];
  const base = { imageUrl: null, startsAt: null, endsAt: null, active: true, createdAt: stamp, updatedAt: stamp };
  const startDay = (iso: string) => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(new Date(iso));
  // In January the new year has begun; any other month, the next one is coming.
  const today = new Date(now);
  const newYear = today.getFullYear() + (today.getMonth() === 0 ? 0 : 1);
  const courseSlide = (id: string, course: Course | undefined, theme: Promotion["theme"], eyebrow: string, priority: number): Promotion => ({
    ...base,
    id,
    placement: "dashboard",
    style: "course",
    theme,
    eyebrow,
    headline: course?.title ?? "A new workshop",
    body: course?.summary ?? "",
    ctaLabel: "See the workshop",
    href: "",
    courseId: course?.id ?? null,
    offers: [],
    priority,
  });

  return [
    ...builtInSlides(now),
    {
      ...base,
      id: "prm_newyear",
      placement: "dashboard",
      style: "campaign",
      theme: "gradient",
      eyebrow: `New Year ${newYear}`,
      headline: "New year, new skill",
      body: "Start the year with a weekend workshop. Every class is live, recorded, and counts towards a certificate.",
      ctaLabel: "See the workshops",
      href: "/courses",
      courseId: null,
      offers: upcoming.slice(0, 3).map(({ course, startsAt }) => ({ title: course.title, note: `Starts ${startDay(startsAt)}` })),
      priority: 90,
      endsAt: new Date(now + 21 * DAY).toISOString(),
    },
    courseSlide("prm_spotlight", spotlight, "night", "New this month", 60),
    { ...courseSlide("prm_home_course", spotlight, "night", "New this month", 60), placement: "home" },
    {
      ...base,
      id: "prm_home_recordings",
      placement: "home",
      style: "campaign",
      theme: "gradient",
      eyebrow: "Good to know",
      headline: "Missed a Saturday? Every class is recorded.",
      body: "Watch it in your workshop room, as often as you like, for weeks after the class.",
      ctaLabel: "How it works",
      href: "/#journey",
      courseId: null,
      offers: [],
      priority: 40,
    },
    courseSlide("prm_second", second, "paper", "Seats are filling", 40),
    {
      ...base,
      id: "prm_recordings",
      placement: "courses",
      style: "announcement",
      theme: "night",
      eyebrow: "Good to know",
      headline: "Missed a Saturday? Every class is recorded.",
      body: "",
      ctaLabel: "How it works",
      href: "/#journey",
      courseId: null,
      offers: [],
      priority: 10,
    },
  ];
}
