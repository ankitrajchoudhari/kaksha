"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import type { CSSProperties, ReactNode } from "react";
import { DomainError } from "@/domain/errors";
import { cn } from "@/lib/cn";
import { Button, ButtonLink } from "./button";

/** A grey stand-in with a light sweeping across it. Give it the size of what is loading. */
export const Skeleton = ({ className, style }: { className?: string; style?: CSSProperties }) => (
  <div aria-hidden className={cn("shimmer rounded-lg bg-wall", className)} style={style} />
);

interface EmptyProps {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export const Empty = ({ title, children, action, className }: EmptyProps) => (
  <div className={cn("grid justify-items-start gap-3 rounded-xl border border-dashed border-wall-deep bg-canvas p-7 md:p-9", className)}>
    <h3>{title}</h3>
    {children && <p className="max-w-prose text-muted">{children}</p>}
    {action}
  </div>
);

interface LoadProps<Data> {
  query: UseQueryResult<Data, Error>;
  skeleton?: ReactNode;
  children: (data: Data) => ReactNode;
}

/** One place decides what loading and failure look like. */
export function Load<Data>({ query, skeleton, children }: LoadProps<Data>) {
  if (query.data !== undefined) return children(query.data);
  if (query.isError) {
    const notFound = query.error instanceof DomainError && query.error.code === "not_found";
    return (
      <Empty
        title={query.error instanceof DomainError ? query.error.message : "This didn't load"}
        action={
          notFound ? (
            <ButtonLink href="/courses">See all workshops</ButtonLink>
          ) : (
            <Button variant="outline" onClick={() => query.refetch()}>
              Try again
            </Button>
          )
        }
      />
    );
  }
  return (
    <div role="status" aria-label="Loading">
      {skeleton ?? (
        <div className="grid gap-4">
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-40" />
        </div>
      )}
    </div>
  );
}
