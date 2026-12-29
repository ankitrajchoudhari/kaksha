"use client";

import { ImageSquare, Trash, UploadSimple } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { shrinkPicture } from "@/lib/shrink-picture";
import { Button } from "./button";

interface PictureFieldProps {
  label: string;
  hint?: string;
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
}

/** Choose a picture, see it, take it off again. It is made small in the browser before it is saved. */
export function PictureField({ label, hint, value, onChange, disabled }: PictureFieldProps) {
  const picker = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  async function choose(file: File | undefined) {
    if (!file) return;
    setError(null);
    try {
      onChange(await shrinkPicture(file));
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "This picture couldn't be used.");
    }
  }

  return (
    <div role="group" aria-label={label} className="grid gap-1.5">
      <p className="text-sm font-semibold leading-tight">{label}</p>
      <div className="flex flex-wrap items-center gap-4">
        <div className="grid aspect-video w-56 place-items-center overflow-hidden rounded-lg border border-line bg-canvas">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="The chosen picture" className="size-full object-cover" />
          ) : (
            <ImageSquare aria-hidden size={36} weight="light" className="text-muted" />
          )}
        </div>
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
          <Button variant="outline" size="sm" disabled={disabled} onClick={() => picker.current?.click()}>
            <UploadSimple size={18} /> {value ? "Change picture" : "Upload picture"}
          </Button>
          {value && (
            <Button variant="ghost" size="sm" disabled={disabled} onClick={() => onChange(null)}>
              <Trash size={18} /> Remove
            </Button>
          )}
        </div>
      </div>
      {(error || hint) && <p role={error ? "alert" : undefined} className={error ? "text-sm font-medium text-ribbon" : "text-sm text-muted"}>{error ?? hint}</p>}
    </div>
  );
}
