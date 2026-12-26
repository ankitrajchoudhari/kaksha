import type { Participation } from "@/domain/certificates";
import { cn } from "@/lib/cn";
import { plural } from "@/lib/format";

/** One mark per class, like a register. */
export function AttendanceBar({ progress }: { progress: Participation }) {
  const { attended, total, qualifies, stillNeeded } = progress;
  return (
    <div>
      <div className="flex gap-1" role="img" aria-label={`Joined ${attended} of ${total} classes`}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={cn("h-2 flex-1 rounded-full transition-colors", i < attended ? "bg-brand" : "bg-ink/10")} />
        ))}
      </div>
      <p className="mt-2 text-sm leading-snug text-muted">
        Joined {attended} of {total}.{" "}
        {qualifies ? "That's enough for the certificate." : `Join ${plural(stillNeeded, "more class", "more classes")} for the certificate.`}
      </p>
    </div>
  );
}
