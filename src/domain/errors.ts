/** A rule said no. The message is written for the person using the site. */
export class DomainError extends Error {
  constructor(
    readonly code:
      | "not_signed_in"
      | "forbidden"
      | "not_found"
      | "invalid"
      | "insufficient_coins"
      | "course_full"
      | "already_enrolled"
      | "not_open",
    message: string,
  ) {
    super(message);
    this.name = "DomainError";
  }
}
