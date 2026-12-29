import { readPicture } from "./shrink-picture";

export interface Size {
  width: number;
  height: number;
}
/** zoom 1 just fills the frame. x and y say which part shows: 0 is the left or top, 1 the right or bottom. */
export interface Crop {
  zoom: number;
  x: number;
  y: number;
  /** Show the whole picture over a blurred copy of itself, so nothing is cut off. */
  whole: boolean;
}
export const CENTRED: Crop = { zoom: 1, x: 0.5, y: 0.5, whole: false };

/** The part of a picture that fills a frame of another shape. */
export function cropArea(picture: Size, frame: Size, { zoom, x, y }: Pick<Crop, "zoom" | "x" | "y">) {
  const scale = Math.max(frame.width / picture.width, frame.height / picture.height) * Math.max(1, zoom);
  const width = frame.width / scale;
  const height = frame.height / scale;
  return { left: (picture.width - width) * x, top: (picture.height - height) * y, width, height };
}

/** How much of the picture is lost when it fills the frame, from 0 to 1. */
export const lostShare = (picture: Size, frame: Size) => {
  const area = cropArea(picture, frame, CENTRED);
  return 1 - (area.width * area.height) / (picture.width * picture.height);
};

/** Reads a file and, when filling the frame would cut off a good part of it, starts by showing it whole. */
export async function openBanner(file: File, frame: Size) {
  const picture = await readPicture(file);
  return { picture, crop: { ...CENTRED, whole: lostShare(picture, frame) > 0.25 } };
}

/** The most characters a saved banner may have. The rules allow 400,000. */
const MAX_SAVED = 380_000;

/** Draws the picture at exactly the frame's size and returns it ready to save. */
export function cutPicture(picture: ImageBitmap, frame: Size, crop: Crop): string {
  const canvas = document.createElement("canvas");
  canvas.width = frame.width;
  canvas.height = frame.height;
  const pen = canvas.getContext("2d")!;
  pen.imageSmoothingQuality = "high";
  if (crop.whole) {
    pen.filter = "blur(40px)";
    // Drawn past the frame on every side, so the blur has no pale edge.
    const area = cropArea(picture, frame, CENTRED);
    pen.drawImage(picture, area.left, area.top, area.width, area.height, -120, -120, frame.width + 240, frame.height + 240);
    pen.filter = "none";
    const scale = Math.min(frame.width / picture.width, frame.height / picture.height);
    const [width, height] = [picture.width * scale, picture.height * scale];
    pen.drawImage(picture, (frame.width - width) / 2, (frame.height - height) / 2, width, height);
  } else {
    const area = cropArea(picture, frame, crop);
    pen.drawImage(picture, area.left, area.top, area.width, area.height, 0, 0, frame.width, frame.height);
  }
  let saved = "";
  for (const quality of [0.86, 0.75, 0.6, 0.45, 0.3]) {
    saved = canvas.toDataURL("image/webp", quality);
    if (saved.length <= MAX_SAVED) return saved;
  }
  // A browser that can't write WebP hands back a large PNG.
  for (const quality of [0.8, 0.6, 0.4]) {
    saved = canvas.toDataURL("image/jpeg", quality);
    if (saved.length <= MAX_SAVED) return saved;
  }
  throw new Error("This picture has too much detail to save. Try a simpler one.");
}
