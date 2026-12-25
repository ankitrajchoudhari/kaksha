"use client";

import { useEffect, useRef, useState } from "react";
import type Player from "video.js/dist/types/player";
import "video.js/dist/video-js.css";
import { CornersOut } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";

const WATERMARK_MOVES_EVERY = 7000;
const SPOTS = ["left-[6%] top-[10%]", "right-[8%] top-[22%]", "left-[30%] top-[48%]", "right-[12%] bottom-[24%]", "left-[8%] bottom-[30%]"];

/** The backend answers this address with a short-lived, encrypted HLS playlist for this learner only. */
const playlistFor = (recordingId: string) =>
  env.dataSource === "demo"
    ? { src: "/demo/sample/index.m3u8", type: "application/x-mpegURL" }
    : { src: `/api/recordings/${encodeURIComponent(recordingId)}/index.m3u8`, type: "application/x-mpegURL" };

export default function RecordingPlayer({ recordingId, viewerEmail }: { recordingId: string; viewerEmail: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState(0);

  useEffect(() => {
    let player: Player | undefined;
    let cancelled = false;
    void import("video.js").then(({ default: videojs }) => {
      if (cancelled || !holder.current) return;
      const element = document.createElement("video-js");
      element.classList.add("vjs-big-play-centered");
      holder.current.append(element);
      player = videojs(element, {
        controls: true,
        fluid: true,
        aspectRatio: "16:9",
        playbackRates: [0.75, 1, 1.25, 1.5, 2],
        // Both would leave the watermark behind. The button below enlarges the whole frame instead.
        controlBar: { pictureInPictureToggle: false, fullscreenToggle: false },
        disablePictureInPicture: true,
        sources: [playlistFor(recordingId)],
      });
    });
    return () => {
      cancelled = true;
      player?.dispose();
    };
  }, [recordingId]);

  useEffect(() => {
    const timer = setInterval(() => setSpot((current) => (current + 1) % SPOTS.length), WATERMARK_MOVES_EVERY);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
    <div ref={frame} className="relative grid content-center overflow-hidden rounded-md bg-black" onContextMenu={(event) => event.preventDefault()}>
      <div ref={holder} data-vjs-player />
      <span aria-hidden className={`pointer-events-none absolute z-10 select-none text-sm text-white/45 [text-shadow:0_0_3px_rgb(0_0_0/0.6)] ${SPOTS[spot]}`}>
        {viewerEmail}
      </span>
    </div>
    <Button variant="outline" size="sm" className="mt-3" onClick={() => void frame.current?.requestFullscreen?.()}>
      <CornersOut size={18} /> Full screen
    </Button>
    </>
  );
}
