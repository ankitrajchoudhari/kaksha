const MAX_FILE = 15 * 1024 * 1024;

/** Opens a picture file, or says in plain words why it can't be used. */
export async function readPicture(file: File): Promise<ImageBitmap> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Use a JPG, PNG or WebP picture.");
  if (file.size > MAX_FILE) throw new Error("This picture is larger than 15 MB. Use a smaller one.");
  return createImageBitmap(file).catch(() => {
    throw new Error("This file couldn't be read as a picture.");
  });
}

/**
 * Turns a photo from someone's computer into a small WebP they can save with a form. Drawing it
 * again also drops everything hidden in the file, such as where the photo was taken.
 */
export async function shrinkPicture(file: File, longestSide = 960): Promise<string> {
  const bitmap = await readPicture(file);
  const scale = Math.min(1, longestSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  // A browser that can't write WebP hands back a PNG, which is accepted too.
  return canvas.toDataURL("image/webp", 0.8);
}
