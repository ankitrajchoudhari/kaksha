import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { COMPANY, SUB_BRAND } from "@/config/brand";

const WAYS = [
  { title: "In the workshop room", note: "Our own class, with everyone on their laptop", photo: "/images/home/workshop-room.webp", position: "object-[50%_70%]" },
  { title: "Online, from home", note: "Join live and ask as you go", photo: "/images/subscribe/online-class.webp", position: "object-center" },
];

/** What Kaksha is within the company: its workshops and online classes, with a photo from a real one. */
export const WorkshopPanel = () => (
  <section className="container-page py-14" aria-labelledby="workshops">
    <h2 id="workshops">
      Learn <em>live</em> with <strong>{COMPANY}</strong>
    </h2>
    <div className="relative isolate mt-6 grid gap-4 overflow-hidden rounded-3xl bg-[#1d4a52] p-4 md:p-5 lg:grid-cols-[1fr_2.6fr]">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[#2a6870] [clip-path:polygon(58%_0,100%_0,100%_72%,34%_38%)]" />
      <div className="flex flex-col items-start rounded-2xl bg-paper p-6">
        <Image src="/images/logo.webp" alt="" width={792} height={180} unoptimized className="h-6 w-auto" />
        <h3 className="mt-5 text-2xl">{SUB_BRAND}: workshops and online classes</h3>
        <p className="mt-3 text-muted">{SUB_BRAND} is where {COMPANY} teaches. Come to a workshop, or join a live class from wherever you are.</p>
        <ButtonLink href="/#timetable" variant="outline" className="mt-6 w-full lg:mt-auto">
          See the timetable
        </ButtonLink>
      </div>
      <ul className="grid gap-4 md:grid-cols-[1.45fr_1fr]">
        {WAYS.map(({ title, note, photo, position }) => (
          <li key={title} className="rounded-2xl bg-paper p-2.5">
            <div className="relative h-56 overflow-hidden rounded-xl md:h-68">
              <Image src={photo} alt="" fill sizes="(min-width:1024px) 520px, 100vw" className={`object-cover ${position}`} draggable={false} />
            </div>
            <div className="px-1.5 pb-1.5 pt-3">
              <h3>{title}</h3>
              <p className="mt-1 text-sm text-muted">{note}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
