"use client";

import * as Radix from "@radix-ui/react-dialog";
import { X } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Slides up from the bottom on phones and sits in the middle everywhere else. */
export function Dialog({ open, onOpenChange, title, description, className, children }: DialogProps) {
  return (
    <Radix.Root open={open} onOpenChange={onOpenChange}>
      <Radix.Portal>
        <Radix.Overlay className="fixed inset-0 z-40 animate-fade bg-ink/50 backdrop-blur-[2px]" />
        <Radix.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] animate-sheet overflow-y-auto rounded-t-xl bg-paper p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-lift outline-none sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[min(32rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:animate-pop sm:rounded-xl sm:p-8",
            className,
          )}
        >
          <span aria-hidden className="mx-auto -mt-2 mb-4 block h-1.5 w-10 rounded-full bg-ink/15 sm:hidden" />
          <Radix.Title className="pr-10 text-[1.4rem]">{title}</Radix.Title>
          {description && <Radix.Description className="mt-2 text-muted">{description}</Radix.Description>}
          <div className="mt-5">{children}</div>
          <Radix.Close className="absolute right-4 top-4 grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-ink/6 hover:text-ink" aria-label="Close">
            <X size={20} weight="bold" />
          </Radix.Close>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
