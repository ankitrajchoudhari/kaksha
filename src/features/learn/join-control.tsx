"use client";

import { VideoCamera } from "@phosphor-icons/react";
import { ButtonLink } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { canJoin } from "@/domain/schedule";
import { cn } from "@/lib/cn";
import type { RoomSession } from "@/services/learning";

export const JoinButton = ({ session, large }: { session: RoomSession; large?: boolean }) =>
  session.joinToken && canJoin(session.phase) ? (
    <ButtonLink href={`/join/${session.joinToken}`} size={large ? "lg" : "sm"} variant="danger" className={cn(!large && "h-10 px-4")}>
      <VideoCamera size={20} weight="fill" /> Join class
    </ButtonLink>
  ) : null;

export function AttendanceTag({ session }: { session: RoomSession }) {
  if (session.phase === "live") return <Tag tone="live">Live now</Tag>;
  if (session.attended) return <Tag tone="good">Attended</Tag>;
  if (session.phase === "ended") return <Tag>Missed</Tag>;
  return null;
}
