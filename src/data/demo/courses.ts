import type { CategoryId, Course, Level } from "@/domain/types";

/** Sample catalogue. Real courses come from instructors through the course form. */
export interface SampleCourse {
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: CategoryId;
  level: Level;
  language: string;
  prerequisites: string;
  priceCoins: number;
  instructors: string[];
  maxSeats: number | null;
  time: string;
  status: Course["status"];
  /** Weeks from the coming Saturday. Negative means it has already started. */
  startsInWeeks: number;
  weekends: number;
  modules: [title: string, ...topics: string[]][];
}

export const SAMPLE_COURSES: SampleCourse[] = [
  {
    slug: "threat-modelling-for-web-teams",
    title: "Threat modelling for web teams",
    summary: "Find the weak spots in a system while it is still a drawing.",
    description:
      "You bring one real system from work. Over four weekends you draw it, attack it on paper, rank what you find and leave with a threat model your team can keep using.",
    category: "security",
    level: "Intermediate",
    language: "English",
    prerequisites: "You have worked on a web application, in any role.",
    priceCoins: 250,
    instructors: ["kabir"],
    maxSeats: 60,
    time: "10:00",
    status: "approved",
    startsInWeeks: -3,
    weekends: 4,
    modules: [
      ["Drawing the system", "Data flow diagrams", "Trust boundaries", "What to leave out"],
      ["Finding threats", "STRIDE, one letter at a time", "Abuse cases", "Login and session flaws"],
      ["Ranking and fixing", "Likelihood and impact", "Cheap fixes first", "Writing it down for developers"],
      ["Keeping it alive", "Reviewing a change", "Your own model, presented"],
    ],
  },
  {
    slug: "sql-for-people-who-report-numbers",
    title: "SQL for people who report numbers",
    summary: "Stop waiting for someone to export the sheet. Ask the database yourself.",
    description:
      "For analysts, accountants and operations people who live in spreadsheets. Every class works on the same messy sales database, so by the end you know it the way you'd know your own.",
    category: "data",
    level: "Beginner",
    language: "Hindi and English",
    prerequisites: "Comfort with spreadsheets. No coding needed.",
    priceCoins: 200,
    instructors: ["fatima"],
    maxSeats: 80,
    time: "11:00",
    status: "approved",
    startsInWeeks: 0,
    weekends: 4,
    modules: [
      ["Asking simple questions", "Select, filter, sort", "Dates that behave", "Blanks and why they bite"],
      ["Joining tables", "One to many", "The rows that vanish", "Checking your totals"],
      ["Summaries", "Grouping", "Month on month", "Running totals"],
      ["The monthly report", "Views", "A report that runs itself", "Explaining your numbers"],
    ],
  },
  {
    slug: "building-with-language-models",
    title: "Building with language models",
    summary: "Make one useful tool on top of a language model, and learn to tell when it is wrong.",
    description:
      "You build a question-answering tool over your own documents. Half the workshop is building it. The other half is measuring it, because a demo that works once is not a product.",
    category: "ai",
    level: "Intermediate",
    language: "English",
    prerequisites: "You can write a small Python script.",
    priceCoins: 400,
    instructors: ["fatima", "kabir"],
    maxSeats: 40,
    time: "16:00",
    status: "approved",
    startsInWeeks: 1,
    weekends: 4,
    modules: [
      ["Prompts as code", "Structured output", "Versioning prompts", "Cost per answer"],
      ["Your documents", "Splitting text", "Search that finds things", "Quoting the source"],
      ["Measuring it", "Building a test set", "Scoring answers", "Reading failures"],
      ["Putting it in front of people", "Guardrails", "Logging", "When to say no"],
    ],
  },
  {
    slug: "cloud-bills-explained",
    title: "Cloud bills, explained",
    summary: "Read a cloud invoice line by line and cut it without breaking anything.",
    description:
      "Two weekends with real, anonymised invoices. You learn what each line means, who caused it and which savings are safe to make on Monday.",
    category: "cloud",
    level: "Beginner",
    language: "English",
    prerequisites: "None.",
    priceCoins: 150,
    instructors: ["kabir"],
    maxSeats: null,
    time: "10:00",
    status: "approved",
    startsInWeeks: 2,
    weekends: 2,
    modules: [
      ["Reading the bill", "Compute, storage, traffic", "Tags", "Finding the owner"],
      ["Cutting it", "Idle machines", "Commitments and their traps", "A monthly habit"],
    ],
  },
  {
    slug: "spotting-fraud-in-the-ledger",
    title: "Spotting fraud in the ledger",
    summary: "The patterns that show up before the scandal does.",
    description:
      "Taught from closed Indian cases. You work through ledgers where something is wrong, and learn to say what, how you know and what you'd ask for next.",
    category: "finance",
    level: "Advanced",
    language: "English",
    prerequisites: "Working knowledge of accounting or audit.",
    priceCoins: 350,
    instructors: ["leela"],
    maxSeats: 50,
    time: "15:00",
    status: "approved",
    startsInWeeks: 1,
    weekends: 4,
    modules: [
      ["Where to look", "Round numbers", "Benford's law", "Period-end entries"],
      ["People and vendors", "Ghost vendors", "Split invoices", "Related parties"],
      ["Following the money", "Tracing payments", "Circular trades", "Building a timeline"],
      ["Writing the report", "Evidence and opinion", "Interview questions", "Your findings, presented"],
    ],
  },
  {
    slug: "your-first-team",
    title: "Your first team",
    summary: "For the week you stop doing the work and start being responsible for it.",
    description:
      "Small group, lots of practice conversations. You rehearse the ones everybody avoids: poor work, a pay question, a resignation, a promotion that isn't happening.",
    category: "leadership",
    level: "Beginner",
    language: "Hindi and English",
    prerequisites: "You lead people now, or will within six months.",
    priceCoins: 180,
    instructors: ["leela"],
    maxSeats: 24,
    time: "17:00",
    status: "approved",
    startsInWeeks: 3,
    weekends: 3,
    modules: [
      ["The first month", "What changed", "One to ones", "Letting go of the work"],
      ["Hard conversations", "Feedback that lands", "Saying no", "Pay and promotion"],
      ["Running the team", "Planning a quarter", "Hiring one person well"],
    ],
  },
  {
    slug: "internal-audit-for-iso-27001",
    title: "Internal audit for ISO 27001",
    summary: "Plan, run and write up an internal security audit.",
    description:
      "A full audit of a made-up company, from the opening meeting to the final report. You take turns as auditor and auditee.",
    category: "security",
    level: "Advanced",
    language: "English",
    prerequisites: "Some exposure to security controls or compliance.",
    priceCoins: 300,
    instructors: ["kabir"],
    maxSeats: 40,
    time: "10:00",
    status: "approved",
    startsInWeeks: -6,
    weekends: 4,
    modules: [
      ["Planning", "Scope", "Checklists that help", "The opening meeting"],
      ["Gathering evidence", "Sampling", "Interviews", "Notes you can defend"],
      ["Judging it", "Nonconformity or observation", "Root cause"],
      ["Reporting", "Writing findings", "The closing meeting", "Follow-up"],
    ],
  },
  {
    slug: "python-for-auditors",
    title: "Python for auditors",
    summary: "Test every transaction, not a sample of forty.",
    description: "Short scripts for the checks auditors repeat every quarter, written and tested in class on sample ledgers.",
    category: "finance",
    level: "Beginner",
    language: "English",
    prerequisites: "None.",
    priceCoins: 260,
    instructors: ["fatima"],
    maxSeats: 60,
    time: "10:00",
    status: "submitted",
    startsInWeeks: 4,
    weekends: 4,
    modules: [
      ["Reading files", "Spreadsheets and CSVs", "Cleaning dates"],
      ["Checks", "Duplicates", "Gaps in sequences", "Limits and approvals"],
      ["Reports", "Exceptions list", "Charts worth showing"],
    ],
  },
];
