"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Page } from "@/components/layout/page";
import { Button, ButtonLink } from "@/components/ui/button";
import { Checklist } from "@/components/ui/checklist";
import { Field, NumberField, Select, Textarea, TextField } from "@/components/ui/field";
import { Load, Skeleton } from "@/components/ui/states";
import { CourseStatusTag } from "@/components/ui/tag";
import { CATEGORIES, CATEGORY_IDS, LANGUAGES, LEVELS } from "@/config/catalog";
import { useCommand, useData } from "@/data/hooks";
import { defaultCpeCredits } from "@/domain/certificates";
import { completenessChecklist, isComplete } from "@/domain/course-review";
import { totalHours } from "@/domain/schedule";
import type { CategoryId, CourseContent, Level } from "@/domain/types";
import type { EditableCourse, SessionDraft } from "@/services/teaching";
import { LinksEditor } from "./links-editor";
import { ScheduleEditor } from "./schedule-editor";
import { SyllabusEditor } from "./syllabus-editor";
import { useAutosave, type SaveState } from "./use-autosave";

const SAVE_TEXT: Record<SaveState, string> = {
  saved: "All changes saved",
  waiting: "Unsaved changes",
  saving: "Saving",
  failed: "Not saved. Check your connection and edit again.",
};

export function CourseForm({ id }: { id: string }) {
  const query = useData("teach.course", { id });
  return (
    <Load query={query} skeleton={<div className="container-page py-12"><Skeleton className="h-150" /></div>}>
      {(data) => <Editor key={`${data.course.id}:${data.course.status}`} data={data} />}
    </Load>
  );
}

const contentOf = ({ course }: EditableCourse): CourseContent => ({
  title: course.title,
  summary: course.summary,
  description: course.description,
  category: course.category,
  level: course.level,
  language: course.language,
  prerequisites: course.prerequisites,
  modules: course.modules,
  instructorIds: course.instructorIds,
  priceCoins: course.priceCoins,
  cpeCredits: course.cpeCredits,
  startDate: course.startDate,
  endDate: course.endDate,
  maxSeats: course.maxSeats,
  whatsappGroupLink: course.whatsappGroupLink,
  links: course.links,
});

/** Blank lines are fine while typing. They are dropped on the way out. */
const tidy = (content: CourseContent): CourseContent => ({
  ...content,
  modules: content.modules.map((module) => ({ ...module, topics: module.topics.map((topic) => topic.trim()).filter(Boolean) })),
});

function Editor({ data }: { data: EditableCourse }) {
  const router = useRouter();
  const { course, editable } = data;
  const [draft, setDraft] = useState(() => ({
    content: contentOf(data),
    sessions: data.sessions.map(({ title, startsAt, endsAt }): SessionDraft => ({ title, startsAt, endsAt })),
  }));
  const { content, sessions } = draft;
  const save = useCommand("teach.save");
  const submit = useCommand("teach.submit", {
    success: "Sent for approval",
    onDone: () => router.push("/teach"),
  });
  const { state, flush } = useAutosave(draft, (value) => save.mutateAsync({ id: course.id, content: tidy(value.content), sessions: value.sessions }));

  const set = (change: Partial<CourseContent>) => setDraft((current) => ({ ...current, content: { ...current.content, ...change } }));
  const setSessions = (next: SessionDraft[]) =>
    setDraft((current) => ({
      content: { ...current.content, cpeCredits: defaultCpeCredits(totalHours(next), data) },
      sessions: next,
    }));

  const checklist = completenessChecklist(tidy(content), sessions.map((session) => ({ ...session, id: "", courseId: "", meetLink: "" })));
  const ready = isComplete(checklist);
  const locked = !editable;

  async function send() {
    try {
      await flush();
      submit.mutate({ id: course.id });
    } catch {
      toast.error("Your last change isn't saved yet, so the course wasn't sent.");
    }
  }

  return (
    <Page
      title={content.title || "Untitled course"}
      intro={<CourseStatusTag status={course.status} />}
      action={
        <div className="flex items-center gap-4">
          <span role="status" className="text-muted">
            {SAVE_TEXT[state]}
          </span>
          {locked && course.status !== "submitted" && (
            <ButtonLink href={`/teach/courses/${course.id}/roster`} variant="outline">
              Learners and recordings
            </ButtonLink>
          )}
        </div>
      }
    >
      {course.reviewComment && editable && (
        <p className="mb-10 border-l-4 border-marigold bg-marigold-pale p-4">
          <strong>From the reviewer:</strong> {course.reviewComment}
        </p>
      )}
      {locked && <p className="mb-10 rounded-md bg-wall/70 p-4">{course.status === "submitted" ? "This course is with the admin. You can edit it again if they send it back." : "This course is published. You can still change its links."}</p>}

      <div className="grid gap-12 lg:grid-cols-[1fr_17rem]">
        <div className="grid min-w-0 gap-14">
          <fieldset disabled={locked} className="contents">
            <Part title="The course">
              <TextField label="Title" value={content.title} onChange={(event) => set({ title: event.target.value })} />
              <TextField label="Short description" hint="One sentence. It shows in the course list and in shared links." maxLength={140} value={content.summary} onChange={(event) => set({ summary: event.target.value })} />
              <Field label="Full description (optional)">
                {(field) => <Textarea {...field} className="min-h-36" value={content.description} onChange={(event) => set({ description: event.target.value })} />}
              </Field>
              <div className="grid gap-5 sm:grid-cols-3">
                <Field label="Subject">
                  {(field) => (
                    <Select {...field} value={content.category} onChange={(event) => set({ category: event.target.value as CategoryId })}>
                      {CATEGORY_IDS.map((category) => (
                        <option key={category} value={category}>
                          {CATEGORIES[category].label}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="Level">
                  {(field) => (
                    <Select {...field} value={content.level} onChange={(event) => set({ level: event.target.value as Level })}>
                      {LEVELS.map((level) => (
                        <option key={level}>{level}</option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="Language">
                  {(field) => (
                    <Select {...field} value={content.language} onChange={(event) => set({ language: event.target.value })}>
                      {LANGUAGES.map((language) => (
                        <option key={language}>{language}</option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>
              <TextField label="What learners need first (optional)" value={content.prerequisites} onChange={(event) => set({ prerequisites: event.target.value })} />
              <fieldset>
                <legend className="mb-2 font-semibold">Instructors</legend>
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  {data.instructors.map((person) => (
                    <label key={person.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        className="size-5 accent-brand"
                        checked={content.instructorIds.includes(person.id)}
                        onChange={(event) =>
                          set({ instructorIds: event.target.checked ? [...content.instructorIds, person.id] : content.instructorIds.filter((key) => key !== person.id) })
                        }
                      />
                      {person.name}
                    </label>
                  ))}
                </div>
              </fieldset>
            </Part>
            <Part title="Syllabus">
              <SyllabusEditor modules={content.modules} onChange={(modules) => set({ modules })} />
            </Part>
            <Part title="Schedule">
              <ScheduleEditor {...{ sessions }} startDate={content.startDate} endDate={content.endDate} modules={content.modules} onDatesChange={set} onChange={setSessions} />
            </Part>
            <Part title="Price and places">
              <div className="grid gap-5 sm:grid-cols-3">
                <NumberField label="Price in coins" min={1} step={1} hint="The admin approves this with the course." value={content.priceCoins || null} onChange={(value) => set({ priceCoins: value ?? 0 })} />
                <NumberField label="CPE credits" min={0} step={0.5} hint="Filled in from class hours." value={content.cpeCredits || null} onChange={(value) => set({ cpeCredits: value ?? 0 })} />
                <NumberField label="Most learners (optional)" min={1} step={1} hint="Leave empty for no limit." value={content.maxSeats} onChange={(maxSeats) => set({ maxSeats })} />
              </div>
            </Part>
          </fieldset>
          <fieldset disabled={course.status === "submitted"} className="contents">
            <Part title="Links">
              <LinksEditor links={content.links} onChange={(links) => set({ links })} />
              {!locked && (
                <TextField label="WhatsApp group invite (optional)" type="url" placeholder="https://chat.whatsapp.com/" value={content.whatsappGroupLink} onChange={(event) => set({ whatsappGroupLink: event.target.value })} />
              )}
            </Part>
          </fieldset>
        </div>

        {!locked && (
          <aside>
            <div className="grid gap-5 lg:sticky lg:top-24">
              <h2 className="text-2xl">Before you submit</h2>
              <Checklist items={checklist} />
              <Button size="lg" disabled={!ready} busy={submit.isPending} onClick={send}>
                Submit for approval
              </Button>
              {!ready && <p className="text-muted">Fill in the open items to submit.</p>}
            </div>
          </aside>
        )}
      </div>
    </Page>
  );
}

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="grid gap-5">
    <h2 className="border-b-2 border-ink/80 pb-2 text-[1.65rem]">{title}</h2>
    {children}
  </section>
);
