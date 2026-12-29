"use client";

import { CardRow } from "@/components/ui/card-row";
import { Empty, Load } from "@/components/ui/states";
import { useNow } from "@/lib/use-now";
import { trending, useShop } from "./open-courses";
import { ProductCard, ProductRowSkeleton } from "./product-card";

/** The courses people look at most, in a row with arrows. */
export function CourseGrid() {
  const { catalog, recharge } = useShop();
  const now = useNow();
  return (
    <section className="container-page pb-14" aria-labelledby="trending">
      <h2 id="trending" className="mb-5">
        <em>Trending</em> <strong>workshops</strong>
      </h2>
      <Load query={catalog} skeleton={<ProductRowSkeleton />}>
        {({ courses }) => {
          if (now === null || !recharge) return <ProductRowSkeleton />;
          const shown = trending(courses, now);
          if (shown.length === 0) return <Empty title="No new workshops have dates yet" />;
          return (
            <CardRow label="trending workshops">
              {shown.map((course) => (
                <ProductCard key={course.id} course={course} recharge={recharge} now={now} />
              ))}
            </CardRow>
          );
        }}
      </Load>
    </section>
  );
}
