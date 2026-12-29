import { Skeleton } from "@/components/ui/states";
import { CourseGridSkeleton } from "@/features/courses/course-card";

/** Shown by Next.js while a page's code arrives: the page's frame, shimmering. */
export default function Loading() {
  return (
    <main id="main" className="pb-20" aria-busy>
      <div className="border-b border-line bg-wall">
        <div className="container-page grid gap-3 pb-8 pt-9 md:pb-10 md:pt-14">
          <Skeleton className="h-10 w-64 bg-wall-deep/60" />
          <Skeleton className="h-5 w-96 max-w-full bg-wall-deep/60" />
        </div>
      </div>
      <div className="container-page pt-8 md:pt-10">
        <CourseGridSkeleton count={3} className="grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3" />
      </div>
    </main>
  );
}
