"use client";

import { MagnifyingGlass } from "@phosphor-icons/react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { Empty, Load, Skeleton } from "@/components/ui/states";
import { CATEGORIES, CATEGORY_IDS } from "@/config/catalog";
import { useDataClient } from "@/data/provider";
import type { CategoryId } from "@/domain/types";
import { formatMonth, plural } from "@/lib/format";
import { NO_FILTERS, type CatalogFilters } from "@/services/catalog-filters";
import { CourseRow } from "./course-row";

const PRICE_STEPS = [200, 300, 400];

const fromUrl = (params: URLSearchParams): CatalogFilters => ({
  search: params.get("search") ?? "",
  category: CATEGORY_IDS.find((id) => id === params.get("category")) ?? "",
  month: params.get("month") ?? "",
  maxPrice: Number(params.get("maxPrice")) || null,
});

const toUrl = (filters: CatalogFilters) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, String(value));
  return params.toString();
};

/** The address bar holds the filters, so a filtered list can be shared or bookmarked. */
export function Catalog() {
  const router = useRouter();
  const pathname = usePathname();
  const [filters, setFilters] = useState(fromUrl(useSearchParams()));
  const applied = useDeferredValue(filters);
  const client = useDataClient();
  const query = useQuery({
    queryKey: ["catalog.list", applied],
    queryFn: () => client.query("catalog.list", applied),
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    router.replace(`${pathname}?${toUrl(applied)}`, { scroll: false });
  }, [applied, pathname, router]);

  const set = (change: Partial<CatalogFilters>) => setFilters((current) => ({ ...current, ...change }));

  return (
    <>
      <form role="search" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]" onSubmit={(event) => event.preventDefault()}>
        <Field label="Search">
          {(field) => (
            <div className="relative">
              <MagnifyingGlass size={20} className="absolute left-3 top-3 text-muted" />
              <Input {...field} type="search" className="pl-10" placeholder="Topic or instructor" value={filters.search} onChange={(event) => set({ search: event.target.value })} />
            </div>
          )}
        </Field>
        <Field label="Subject">
          {(field) => (
            <Select {...field} value={filters.category} onChange={(event) => set({ category: event.target.value as CategoryId | "" })}>
              <option value="">All subjects</option>
              {CATEGORY_IDS.map((id) => (
                <option key={id} value={id}>
                  {CATEGORIES[id].label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Starts in">
          {(field) => (
            <Select {...field} value={filters.month} onChange={(event) => set({ month: event.target.value })}>
              <option value="">Any month</option>
              {query.data?.months.map((month) => (
                <option key={month} value={month}>
                  {formatMonth(`${month}-15T00:00:00Z`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Price">
          {(field) => (
            <Select {...field} value={filters.maxPrice ?? ""} onChange={(event) => set({ maxPrice: Number(event.target.value) || null })}>
              <option value="">Any price</option>
              {PRICE_STEPS.map((price) => (
                <option key={price} value={price}>
                  Up to {price} coins
                </option>
              ))}
            </Select>
          )}
        </Field>
      </form>
      <div className="mt-8">
        <Load query={query} skeleton={<Skeleton className="h-150" />}>
          {({ courses }) =>
            courses.length === 0 ? (
              <Empty title="No courses match" action={<Button onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>}>
                Try another subject, or remove the month or price.
              </Empty>
            ) : (
              <>
                <p aria-live="polite" className="border-b-2 border-ink/80 pb-2 font-semibold">
                  {plural(courses.length, "course")}
                </p>
                <ul>
                  {courses.map((course) => (
                    <CourseRow key={course.id} course={course} />
                  ))}
                </ul>
              </>
            )
          }
        </Load>
      </div>
    </>
  );
}
