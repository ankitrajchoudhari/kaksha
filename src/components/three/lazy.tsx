"use client";

import dynamic from "next/dynamic";
import { Component, useSyncExternalStore, type ReactNode } from "react";
import { CLASSROOM_ART } from "@/components/art/course-art";
import { CoinIcon } from "@/components/art/coin";
import { IsoArt } from "@/components/art/iso";
import type { BoardMessage } from "./classroom-scene";

/** three.js is downloaded after the page is readable, and only where a scene is shown. */
const LazyClassroom = dynamic(() => import("./classroom-scene"), { ssr: false, loading: () => <ClassroomPicture /> });
const LazyCoin = dynamic(() => import("./coin-scene"), { ssr: false, loading: () => <CoinPicture /> });

const ClassroomPicture = () => (
  <div className="grid size-full place-items-center p-6">
    <IsoArt boxes={CLASSROOM_ART} className="max-h-full w-full max-w-xl opacity-60" />
  </div>
);
const CoinPicture = () => <CoinIcon className="size-full p-[12%]" />;

const MOTION = "(prefers-reduced-motion: reduce)";
const useReducedMotion = () =>
  useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(MOTION);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(MOTION).matches,
    () => true,
  );

/** Browsers without WebGL get the drawing. */
class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function Classroom({ message }: { message: BoardMessage }) {
  const still = useReducedMotion();
  return (
    <SceneBoundary fallback={<ClassroomPicture />}>
      <LazyClassroom message={message} still={still} />
    </SceneBoundary>
  );
}

export const Coin3d = ({ spins }: { spins: number }) => (
  <SceneBoundary fallback={<CoinPicture />}>
    <LazyCoin spins={spins} />
  </SceneBoundary>
);
