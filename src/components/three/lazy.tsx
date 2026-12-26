"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import { CoinIcon } from "@/components/art/coin";

/** three.js is downloaded after the page is readable, and only where a scene is shown. */
const LazyCoin = dynamic(() => import("./coin-scene"), { ssr: false, loading: () => <CoinPicture /> });

const CoinPicture = () => <CoinIcon className="size-full p-[12%]" />;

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

export const Coin3d = ({ spins }: { spins: number }) => (
  <SceneBoundary fallback={<CoinPicture />}>
    <LazyCoin spins={spins} />
  </SceneBoundary>
);
