"use client";

import { Star } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/field";
import { Stars } from "@/components/ui/stars";
import { useCommand } from "@/data/hooks";
import { FEEDBACK_MAX, feedbackProblem } from "@/domain/feedback";
import { cn } from "@/lib/cn";
import type { CourseRoom } from "@/services/learning";

const WORDS = ["Bad", "Not good", "Okay", "Good", "Very good"];

/** Shown in the workshop room once the last class is over. After sending, it folds up to what the person said. */
export function FeedbackForm({ courseId, mine }: { courseId: string; mine: CourseRoom["feedback"]["mine"] }) {
  const [editing, setEditing] = useState(false);
  const [stars, setStars] = useState(mine?.stars ?? 0);
  const [text, setText] = useState(mine?.text ?? "");
  const [mayPublish, setMayPublish] = useState(mine?.mayPublish ?? false);
  const [touched, setTouched] = useState(false);
  const send = useCommand("feedback.send", { success: "Thank you for your feedback", onDone: () => setEditing(false) });
  const problem = feedbackProblem({ stars, text });

  if (mine && !editing) {
    return (
      <section id="feedback" aria-label="Your feedback" className="surface mb-12 flex scroll-mt-24 flex-wrap items-center justify-between gap-4 p-5 md:p-6">
        <div>
          <p className="flex items-center gap-3 font-semibold">
            Your feedback <Stars value={mine.stars} />
          </p>
          <p className="mt-1 break-words text-muted">{mine.text}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
          Change it
        </Button>
      </section>
    );
  }

  return (
    <section id="feedback" aria-labelledby="feedback-title" className="surface mb-12 scroll-mt-24 p-5 md:p-7">
      <h2 id="feedback-title" className="text-2xl">
        You finished it. How was it?
      </h2>
      <form
        className="mt-5 grid max-w-2xl gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          setTouched(true);
          if (!problem) send.mutate({ courseId, stars, text, mayPublish });
        }}
      >
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">Your rating</legend>
          <div className="flex items-center gap-1">
            {WORDS.map((word, at) => (
              <label key={word} className="cursor-pointer rounded-md p-0.5 has-[:focus-visible]:focus-ring">
                <input type="radio" name="stars" className="sr-only" checked={stars === at + 1} onChange={() => setStars(at + 1)} aria-label={`${at + 1} out of 5: ${word}`} />
                <Star aria-hidden size={36} weight="fill" className={cn("transition-colors", at < stars ? "text-star" : "text-wall-deep hover:text-star/50")} />
              </label>
            ))}
            {stars > 0 && <span className="ml-2 font-medium">{WORDS[stars - 1]}</span>}
          </div>
        </fieldset>
        <Field label="What was good, and what could be better?" hint={`${text.length}/${FEEDBACK_MAX}`}>
          {(field) => <Textarea {...field} maxLength={FEEDBACK_MAX} value={text} onChange={(event) => setText(event.target.value)} />}
        </Field>
        <label className="flex items-start gap-3">
          <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-brand" checked={mayPublish} onChange={(event) => setMayPublish(event.target.checked)} />
          <span>You may show this on the website with my name.</span>
        </label>
        {touched && problem && (
          <p role="alert" className="font-medium text-ribbon">
            {problem}
          </p>
        )}
        <div className="flex gap-3">
          <Button type="submit" busy={send.isPending}>
            Send feedback
          </Button>
          {mine && (
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </section>
  );
}
