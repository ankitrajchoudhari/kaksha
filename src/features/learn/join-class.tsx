"use client";

import { useEffect, useRef } from "react";
import { AuthPage } from "@/features/auth/auth-page";
import { ButtonLink } from "@/components/ui/button";
import { env } from "@/config/env";
import { useCommand } from "@/data/hooks";
import { formatDateTime, formatTime } from "@/lib/format";

/** Opening this page is what marks attendance. The service checks the time window. */
export function JoinClass({ token }: { token: string }) {
  const join = useCommand("learning.join", { quiet: true });
  const { mutate, data, error } = join;
  const asked = useRef(false);

  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    mutate({ token });
  }, [mutate, token]);

  useEffect(() => {
    // The demo has no real meeting to open, so it stops here and says so.
    if (data?.meetLink && env.dataSource === "http") window.location.replace(data.meetLink);
  }, [data]);

  if (error) {
    return (
      <AuthPage title="We can't open this class" intro={error.message}>
        <ButtonLink href="/dashboard">Go to my classes</ButtonLink>
      </AuthPage>
    );
  }
  if (!data) return <AuthPage title="Opening your class">{null}</AuthPage>;

  const room = (
    <ButtonLink href={`/learn/${data.courseSlug}`} variant={data.phase === "upcoming" ? "primary" : "outline"}>
      Open course room
    </ButtonLink>
  );
  if (data.meetLink) {
    return (
      <AuthPage title="You're marked present" intro={`${data.sessionTitle}, until ${formatTime(data.endsAt)}`}>
        <p className="mb-6">
          {env.dataSource === "demo" ? "On the live site, Google Meet opens at this point. The demo has no real meeting." : "Opening Google Meet."}
        </p>
        {room}
      </AuthPage>
    );
  }
  const over = data.phase === "ended";
  return (
    <AuthPage
      title={over ? "This class has ended" : "It's not time yet"}
      intro={
        over
          ? "The recording will be in your course room."
          : `${data.sessionTitle} starts on ${formatDateTime(data.startsAt)}. This link opens ${data.opensMinutesBefore} minutes before.`
      }
    >
      {room}
    </AuthPage>
  );
}
