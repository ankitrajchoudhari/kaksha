/** An uploaded picture is made small before it is saved, so this is far more than one needs. */
const MAX_LENGTH = 400_000;

/** A page or file on this site, an https address, or an uploaded picture. Nothing that can hold a script, such as SVG. */
export const isPictureAddress = (value: string) =>
  value.length <= MAX_LENGTH && (/^(\/(?!\/)|https:\/\/)/.test(value) || /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(value));
