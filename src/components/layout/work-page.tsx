"use client";

import type { ComponentProps } from "react";
import { useArea } from "@/data/provider";
import { AdminTitle } from "@/features/admin/admin-title";
import { Page } from "./page";

/** A screen both sites use. On the admin site its shell is the page already, so only the title and the work are drawn. */
export function WorkPage(props: ComponentProps<typeof Page>) {
  if (useArea() !== "admin") return <Page {...props} />;
  return (
    <>
      <AdminTitle intro={props.intro} action={props.action}>
        {props.title}
      </AdminTitle>
      {props.children}
    </>
  );
}
