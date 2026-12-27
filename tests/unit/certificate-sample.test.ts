import { describe, expect, it } from "vitest";
import { env } from "@/config/env";
import { SAMPLE_CAPTION, SAMPLE_CERTIFICATE } from "@/features/home/certificate-sample";

describe("home sample certificate", () => {
  it("is labelled as a sample and names no invented person", () => {
    expect(SAMPLE_CAPTION).toMatch(/^Sample certificate\./);
    expect(SAMPLE_CERTIFICATE.publicCode).toBe("SAMPLE");
    expect(SAMPLE_CERTIFICATE.namePrinted).toBe("Your name here");
    expect(SAMPLE_CERTIFICATE.instructors).toEqual(["your course's instructors"]);
  });

  it("has no placeholder text or example.com address left", () => {
    const text = JSON.stringify(SAMPLE_CERTIFICATE);
    expect(text).not.toMatch(/CERT-SAMPLE|example\.com|your instructor"/);
  });

  it("points its QR code at this site's real check page", () => {
    expect(SAMPLE_CERTIFICATE.verifyUrl).toBe(`${env.appUrl}/verify`);
    expect(new URL(SAMPLE_CERTIFICATE.verifyUrl).pathname).toBe("/verify");
  });
});
