import { CheckCircle, Circle } from "@phosphor-icons/react";
import type { ChecklistItem } from "@/domain/course-review";

export const Checklist = ({ items }: { items: ChecklistItem[] }) => (
  <ul className="grid gap-1.5">
    {items.map((item) => (
      <li key={item.id} className="flex items-center gap-2.5">
        {item.done ? <CheckCircle size={22} weight="fill" className="text-accent" /> : <Circle size={22} className="text-ribbon" />}
        <span className={item.done ? "text-muted" : "font-semibold"}>
          {item.label}
          <span className="sr-only">{item.done ? ", filled in" : ", missing"}</span>
        </span>
      </li>
    ))}
  </ul>
);
