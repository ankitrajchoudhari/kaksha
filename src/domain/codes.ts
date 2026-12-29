// No 0/O or 1/I, because people read these codes aloud and type them by hand.
const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export const randomCode = (length: number, random: () => number = Math.random) =>
  Array.from({ length }, () => CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)]).join("");

/** How every code is compared: without the spaces and small letters people type. */
export const tidyCode = (code: string) => code.trim().toUpperCase();
