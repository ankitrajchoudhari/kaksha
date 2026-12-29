"use client";

import { ArrowSquareOut, Play, WhatsappLogo } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { Page, SectionTitle } from "@/components/layout/page";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Load, Skeleton } from "@/components/ui/states";
import { Tag } from "@/components/ui/tag";
import { useData } from "@/data/hooks";
import { formatDate, formatTimeRange, formatWeekday, plural } from "@/lib/format";
import type { CourseRoom as Room, RoomSession } from "@/services/learning";
import { AttendanceBar } from "./attendance-bar";
import { FeedbackForm } from "./feedback-form";
import { AttendanceTag, JoinButton } from "./join-control";

const RecordingPlayer = dynamic(() => import("./recording-player"), { ssr: false, loading: () => <Skeleton className="aspect-video" /> });

export function CourseRoom({ slug }: { slug: string }) {
  const query = useData("learning.room", { slug }, { refreshEvery: 60_000 });
  return (
    <Load query={query} skeleton={<div className="container-page py-12"><Skeleton className="h-150" /></div>}>
      {(room) => <RoomView room={room} />}
    </Load>
  );
}

function RoomView({ room }: { room: Room }) {
  const [watching, setWatching] = useState<RoomSession | null>(null);
  return (
    <Page
      title={room.title}
      intro={`Workshop room, taught by ${room.instructors.join(" and ")}`}
      action={
        <ButtonLink href={`/courses/${room.slug}`} variant="outline">
          Syllabus
        </ButtonLink>
      }
    >
      {room.feedback.open && <FeedbackForm courseId={room.id} mine={room.feedback.mine} />}
      <div className="grid gap-12 lg:grid-cols-[1fr_20rem]">
        <section aria-label="Classes">
          <SectionTitle>Classes</SectionTitle>
          <ul className="border-t-2 border-ink/80">
            {room.sessions.map((session) => (
              <li key={session.id} className="grid items-center gap-x-6 gap-y-2 border-b border-line py-4 sm:grid-cols-[9.5rem_1fr_auto]">
                <div className="leading-snug">
                  <p className="font-semibold">{formatWeekday(session.startsAt)}</p>
                  <p className="tabular text-base text-muted">{formatTimeRange(session.startsAt, session.endsAt)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h3>{session.title}</h3>
                  <AttendanceTag session={session} />
                </div>
                <div className="sm:text-right">
                  <JoinButton session={session} />
                  <RecordingState session={session} onWatch={() => setWatching(session)} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-muted">
            Join opens {room.joinWindowMinutes} minutes before class. Your links are personal and mark your own attendance, so don&apos;t pass them on.
          </p>
        </section>

        <aside className="grid content-start gap-9">
          <section>
            <h2 className="mb-3 text-2xl">Certificate</h2>
            {room.certificateCode ? (
              <>
                <p className="mb-3">You earned {room.cpeCredits} CPE credits.</p>
                <ButtonLink href="/certificates">Open certificate</ButtonLink>
              </>
            ) : (
              <>
                <AttendanceBar progress={room.progress} />
                <p className="mt-2 text-muted">
                  You need {room.thresholdPercent}%. It&apos;s issued {plural(room.certificateDelayHours, "hour")} after the last class.
                </p>
              </>
            )}
          </section>
          <section>
            <h2 className="mb-3 text-2xl">Material</h2>
            <ul className="grid gap-2">
              {room.links.map((link) => (
                <li key={link.id}>
                  <a href={link.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold underline underline-offset-4">
                    {link.label} <ArrowSquareOut size={18} />
                  </a>
                </li>
              ))}
              {room.whatsappGroupLink && (
                <li>
                  <a href={room.whatsappGroupLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-semibold underline underline-offset-4">
                    Workshop WhatsApp group <WhatsappLogo size={18} />
                  </a>
                </li>
              )}
            </ul>
          </section>
          <p className="text-muted">
            Stuck? <Link href="/contact" className="underline">Contact support</Link>
          </p>
        </aside>
      </div>
      <Dialog
        open={watching !== null}
        onOpenChange={(open) => !open && setWatching(null)}
        title={watching?.title ?? ""}
        description={watching?.recording ? `Available until ${formatDate(watching.recording.availableUntil)}` : undefined}
        className="sm:w-[min(60rem,calc(100vw-2rem))]"
      >
        {watching?.recording && <RecordingPlayer recordingId={watching.recording.id} viewerEmail={room.viewer.email} />}
      </Dialog>
    </Page>
  );
}

function RecordingState({ session, onWatch }: { session: RoomSession; onWatch: () => void }) {
  if (session.phase !== "ended") return null;
  const { recording } = session;
  if (!recording) return <span className="text-muted">Recording to come</span>;
  if (recording.status === "expired") return <span className="text-muted">Recording deleted</span>;
  if (recording.status === "processing") return <Tag tone="info">Processing</Tag>;
  return (
    <div className="grid gap-1 sm:justify-items-end">
      <Button variant="outline" size="sm" onClick={onWatch} aria-label={`Watch ${session.title}`}>
        <Play size={16} weight="fill" /> Watch
      </Button>
      <span className="text-base text-muted">Until {formatDate(recording.availableUntil)}</span>
    </div>
  );
}
