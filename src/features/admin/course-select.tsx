"use client";

import { Field, Select } from "@/components/ui/field";
import { useData } from "@/data/hooks";
import type { CourseStatus } from "@/domain/types";

interface CourseSelectProps {
  value: string;
  onChange: (id: string) => void;
  statuses?: CourseStatus[];
}

export function CourseSelect({ value, onChange, statuses = ["approved"] }: CourseSelectProps) {
  const query = useData("admin.courses", undefined);
  return (
    <Field label="Workshop">
      {(field) => (
        <Select {...field} required value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="">Choose a workshop</option>
          {query.data
            ?.filter((course) => statuses.includes(course.status))
            .map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
        </Select>
      )}
    </Field>
  );
}
