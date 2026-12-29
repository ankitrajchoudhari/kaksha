"use client";

import { ShowFor } from "@/components/layout/session";
import { ButtonLink } from "@/components/ui/button";

/** Until the plan can be bought: a free account for guests, the courses for people who have one. */
export const SubscribeButton = ({ className }: { className?: string }) => (
  <>
    <ShowFor when="guest">
      <ButtonLink href="/signup" className={className}>
        Get started free
      </ButtonLink>
    </ShowFor>
    <ShowFor when="member">
      <ButtonLink href="/courses" className={className}>
        Browse workshops
      </ButtonLink>
    </ShowFor>
  </>
);
