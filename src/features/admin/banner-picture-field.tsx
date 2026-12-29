"use client";

import { ArrowCounterClockwise, Trash, UploadSimple } from "@phosphor-icons/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { SwitchField } from "@/components/ui/switch-field";
import { cn } from "@/lib/cn";
import { CENTRED, cutPicture, openBanner, type Crop, type Size } from "@/lib/crop-picture";

interface BannerPictureFieldProps {
  label: string;
  frame: Size;
  value: string | null;
  onChange: (value: string | null) => void;
  error?: string;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Upload any picture and it comes out at exactly the banner's size. It is centred by itself;
 * dragging it or moving the sliders chooses another part. While the file is open every change
 * is cut from the original, so nothing gets blurrier.
 */
export function BannerPictureField({ label, frame, value, onChange, error }: BannerPictureFieldProps) {
  const picker = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState<{ picture: ImageBitmap; crop: Crop } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const drag = useRef<{ x: number; y: number; crop: Crop } | null>(null);
  useEffect(() => () => open?.picture.close(), [open?.picture]); // eslint-disable-line react-hooks/exhaustive-deps

  function cut(picture: ImageBitmap, crop: Crop) {
    setOpen({ picture, crop });
    try {
      onChange(cutPicture(picture, frame, crop));
      setProblem(null);
    } catch (reason) {
      setProblem(reason instanceof Error ? reason.message : "This picture couldn't be used.");
    }
  }
  async function choose(file: File | undefined) {
    if (!file) return;
    try {
      const { picture, crop } = await openBanner(file, frame);
      cut(picture, crop);
    } catch (reason) {
      setProblem(reason instanceof Error ? reason.message : "This picture couldn't be used.");
    }
  }
  const change = (part: Partial<Crop>) => open && cut(open.picture, { ...open.crop, ...part });

  const canDrag = open !== null && !open.crop.whole;
  function move(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current || !open) return;
    const box = event.currentTarget.getBoundingClientRect();
    const { crop, x, y } = drag.current;
    // How far the picture sticks out of the frame, in screen pixels: dragging that far goes from one edge to the other.
    const scale = Math.max(box.width / open.picture.width, box.height / open.picture.height) * crop.zoom;
    const [overX, overY] = [open.picture.width * scale - box.width, open.picture.height * scale - box.height];
    change({
      x: overX > 1 ? clamp(crop.x - (event.clientX - x) / overX) : crop.x,
      y: overY > 1 ? clamp(crop.y - (event.clientY - y) / overY) : crop.y,
    });
  }

  const slider = (name: string, key: "zoom" | "x" | "y", min: number, max: number) => (
    <label className="grid grid-cols-[6rem_1fr] items-center gap-3 text-sm">
      {name}
      <input type="range" min={min} max={max} step={0.01} value={open!.crop[key]} onChange={(event) => change({ [key]: Number(event.target.value) })} className="accent-brand" />
    </label>
  );

  const message = problem ?? error;
  return (
    <div role="group" aria-label={label} className="grid gap-2.5">
      <p className="text-sm font-semibold leading-tight">{label}</p>
      {value && (
        <div
          className={cn("overflow-hidden rounded-lg border border-line bg-canvas", frame.height > frame.width && "w-40", canDrag && "cursor-grab touch-none active:cursor-grabbing")}
          style={{ aspectRatio: `${frame.width} / ${frame.height}` }}
          onPointerDown={(event) => {
            if (!canDrag) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, y: event.clientY, crop: open.crop };
          }}
          onPointerMove={move}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="The banner as it will be saved" draggable={false} className="size-full select-none object-cover" />
        </div>
      )}
      <input
        ref={picker}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-label={`${label}: choose a file`}
        onChange={(event) => {
          void choose(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => picker.current?.click()}>
          <UploadSimple size={18} /> {value ? "Change picture" : "Upload picture"}
        </Button>
        {value && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setOpen(null);
              onChange(null);
            }}
          >
            <Trash size={18} /> Remove
          </Button>
        )}
      </div>
      {open && value && (
        <div className="grid gap-3 rounded-lg bg-canvas p-4">
          <SwitchField label="Show the whole picture" hint="Nothing is cut off. The empty space is filled with the picture itself, blurred." checked={open.crop.whole} onChange={(whole) => change({ whole })} />
          {!open.crop.whole && (
            <>
              {slider("Zoom", "zoom", 1, 3)}
              {slider("Left to right", "x", 0, 1)}
              {slider("Up and down", "y", 0, 1)}
              <Button variant="ghost" size="sm" className="justify-self-start" onClick={() => change(CENTRED)}>
                <ArrowCounterClockwise size={16} /> Centre it again
              </Button>
            </>
          )}
        </div>
      )}
      <p role={message ? "alert" : undefined} className={message ? "text-sm font-medium text-ribbon" : "text-sm text-muted"}>
        {message ?? `Cut to ${frame.width} × ${frame.height} for you. In Canva, use that size and nothing has to be cut.`}
      </p>
    </div>
  );
}
