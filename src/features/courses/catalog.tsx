"use client";

import { MagnifyingGlass } from "@phosphor-icons/react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { Empty, Load } from "@/components/ui/states";
import { CATEGORIES, CATEGORY_IDS } from "@/config/catalog";
import { useDataClient } from "@/data/provider";
import type { CategoryId } from "@/domain/types";
import { useHydrated } from "@/lib/use-hydrated";
import { formatMonth, plural } from "@/lib/format";
import { NO_FILTERS, type CatalogFilters } from "@/services/catalog-filters";
import { fromUrl, toUrl } from "./catalog-url";
import { CourseCard, CourseGridSkeleton } from "./course-card";
import { CATALOG_GRID, skeletonCount } from "./skeleton-count";

const PRICE_STEPS = [200, 300, 400];

/** The address bar holds the filters, so a filtered list can be shared or bookmarked. */
export function Catalog() {
  const router = useRouter();
  const pathname = usePathname();
  const address = useSearchParams().toString();
  const [filters, setFilters] = useState(() => fromUrl(new URLSearchParams(address)));
  // Addresses this form asked for that may not have arrived yet.
  const asked = useRef<string[]>([]);
  const applied = useDeferredValue(filters);
  const client = useDataClient();
  const cache = useQueryClient();
  // The offer line may load the list before this part of the page has hydrated. Until then, draw
  // what the server drew: the loading cards.
  const hydrated = useHydrated();
  // The home page usually loaded the full list already, so we know how many cards to draw.
  const known = !hydrated ? undefined : cache.getQueryData<{ courses: unknown[] }>(["catalog.list", NO_FILTERS])?.courses.length;
  const query = useQuery({
    queryKey: ["catalog.list", applied],
    queryFn: () => client.query("catalog.list", applied),
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    // Only when the filters really changed: on first load the address already matches, and a
    // needless replace makes the router ask the server for the page again.
    const wanted = toUrl(applied);
    if (new URLSearchParams(window.location.search).toString() === wanted) return;
    asked.current.push(wanted);
    router.replace(wanted ? `${pathname}?${wanted}` : pathname, { scroll: false });
  }, [applied, pathname, router]);

  // The header search and the Explore menu change the address while this list is open. Follow
  // them, but ignore addresses this form set itself, or fast typing would be undone.
  useEffect(() => {
    const at = asked.current.indexOf(address);
    if (at >= 0) asked.current.splice(0, at + 1);
    else setFilters((current) => (toUrl(current) === address ? current : fromUrl(new URLSearchParams(address))));
  }, [address]);

  const set = (change: Partial<CatalogFilters>) => setFilters((current) => ({ ...current, ...change }));

  return (
    <>
      <form role="search" className="surface grid gap-4 p-4 sm:grid-cols-2 md:p-5 lg:grid-cols-[2fr_1fr_1fr_1fr]" onSubmit={(event) => event.preventDefault()}>
        <Field label="Search">
          {(field) => (
            <div className="relative">
              <MagnifyingGlass size={20} className="pointer-events-none absolute left-4 top-3.5 text-muted" />
              <Input {...field} type="search" className="rounded-full pl-11" placeholder="Topic or instructor" value={filters.search} onChange={(event) => set({ search: event.target.value })} />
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
              {hydrated && query.data?.months.map((month) => (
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
        {!hydrated ? <CourseGridSkeleton count={skeletonCount(undefined)} className={CATALOG_GRID} /> : <Load query={query} skeleton={<CourseGridSkeleton count={skeletonCount(known)} className={CATALOG_GRID} />}>
          {({ courses }) =>
            courses.length === 0 ? (
              <Empty title="No workshops match" action={<Button onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>}>
                Try another subject, or remove the month or price.
              </Empty>
            ) : (
              <>
                <div className="mb-5 flex items-center justify-between gap-3">
                  <p aria-live="polite" className="font-display font-semibold">
                    {plural(courses.length, "workshop")}
                  </p>
                  {toUrl(filters) && (
                    <button type="button" onClick={() => setFilters(NO_FILTERS)} className="text-sm font-medium text-accent underline underline-offset-4">
                      Clear filters
                    </button>
                  )}
                </div>
                <ul className={CATALOG_GRID}>
                  {courses.map((course) => (
                    <li key={course.id}>
                      <CourseCard course={course} />
                    </li>
                  ))}
                </ul>
              </>
            )
          }
        </Load>}
      </div>
    </>
  );
}
