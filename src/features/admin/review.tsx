"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Coins } from "@/components/art/coin";
import { Button } from "@/components/ui/button";
import { Checklist } from "@/components/ui/checklist";
import { NumberField } from "@/components/ui/field";
import { ReasonDialog } from "@/components/ui/reason-dialog";
import { Load } from "@/components/ui/states";
import { CourseStatusTag } from "@/components/ui/tag";
import { CATEGORIES } from "@/config/catalog";
import { useCommand, useData } from "@/data/hooks";
import { isComplete } from "@/domain/course-review";
import { formatDateTime, formatTime, plural } from "@/lib/format";
import type { Decision, getReview } from "@/services/admin";
import { AdminTitle } from "./admin-shell";

export function Review({ id }: { id: string }) {
  const query = useData("admin.review", { id });
  return <Load query={query}>{(data) => <ReviewSheet data={data} />}</Load>;
}

const SEND_BACK: Record<Exclude<Decision, "approved">, { title: string; description: string; action: string }> = {
  changes_requested: { title: "Ask for changes", description: "The workshop goes back to the instructor with your comment.", action: "Send back" },
  rejected: { title: "Reject this workshop", description: "The instructor gets your reason by email.", action: "Reject workshop" },
};

function ReviewSheet({ data }: { data: ReturnType<typeof getReview> }) {
  const { course, sessions, summary, checklist } = data;
  const router = useRouter();
  const [cpeCredits, setCpe] = useState<number | null>(course.cpeCredits);
  const [sendingBack, setSendingBack] = useState<keyof typeof SEND_BACK | null>(null);
  const decide = useCommand("admin.decide", { success: "Decision sent to the instructor", onDone: () => router.push("/admin/approvals") });
  const send = (decision: Decision, comment = "") => decide.mutate({ id: course.id, decision, comment, cpeCredits: cpeCredits ?? 0 });
  const facts: [string, string][] = [
    ["Instructor", data.instructors.join(" and ")],
    ["Subject", CATEGORIES[course.category].label],
    ["Level", course.level],
    ["Language", course.language],
    ["Needs first", course.prerequisites || "Nothing"],
    ["Places", course.maxSeats === null ? "No limit" : String(course.maxSeats)],
    ["WhatsApp group", course.whatsappGroupLink || "None"],
  ];

  return (
    <>
      <AdminTitle intro={course.summary}>{course.title}</AdminTitle>
      <div className="grid gap-12 xl:grid-cols-[1fr_19rem]">
        <div className="grid min-w-0 content-start gap-10">
          <p className="max-w-prose text-lg">{course.description}</p>
          <dl className="grid grid-cols-[9rem_1fr] gap-y-1.5">
            {facts.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted">{label}</dt>
                <dd className="break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <section>
            <h2 className="mb-3 text-2xl">Syllabus</h2>
            <ol className="border-t-2 border-ink/80">
              {course.modules.map((module, index) => (
                <li key={module.id} className="border-b border-line py-3">
                  <h3>
                    {index + 1}. {module.title}
                  </h3>
                  <p className="text-muted">{module.topics.join(", ")}</p>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h2 className="mb-3 text-2xl">
              {plural(sessions.length, "class", "classes")}, {plural(summary.totalHours, "hour")}
            </h2>
            <ul className="border-t-2 border-ink/80">
              {sessions.map((session) => (
                <li key={session.id} className="flex flex-wrap justify-between gap-x-6 border-b border-line py-2">
                  <span>{session.title}</span>
                  <span className="tabular text-muted">
                    {formatDateTime(session.startsAt)} to {formatTime(session.endsAt)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="mb-3 text-2xl">Links</h2>
            <ul className="grid gap-1.5">
              {course.links.map((link) => (
                <li key={link.id}>
                  <strong>{link.label}</strong> <span className="break-all text-muted">{link.url}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <aside>
          <div className="grid gap-5 xl:sticky xl:top-24">
            {course.status !== "submitted" ? (
              <CourseStatusTag status={course.status} />
            ) : (
              <>
                <div className="flex items-baseline justify-between rounded-md bg-marigold-pale p-4">
                  Price
                  <Coins amount={course.priceCoins} size={24} className="text-2xl" />
                </div>
                <NumberField label="CPE credits" min={0} step={0.5} hint="You have the final say on this." value={cpeCredits} onChange={setCpe} />
                <Checklist items={checklist} />
                <Button size="lg" busy={decide.isPending} disabled={!isComplete(checklist) || !cpeCredits} onClick={() => send("approved")}>
                  Approve and publish
                </Button>
                <Button variant="outline" onClick={() => setSendingBack("changes_requested")}>
                  Ask for changes
                </Button>
                <Button variant="ghost" className="text-ribbon" onClick={() => setSendingBack("rejected")}>
                  Reject
                </Button>
              </>
            )}
          </div>
        </aside>
      </div>
      {sendingBack && (
        <ReasonDialog
          {...SEND_BACK[sendingBack]}
          open
          onOpenChange={(open) => !open && setSendingBack(null)}
          danger={sendingBack === "rejected"}
          busy={decide.isPending}
          onConfirm={(reason) => send(sendingBack, reason)}
        />
      )}
    </>
  );
}
