import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PARTNERS } from "@/config/partners";
import { CERTIFICATE_SAMPLE } from "@/features/home/certificate-sample";

describe("home pictures", () => {
  it("says the certificate is a sample, also to people who can't see it", () => {
    expect(CERTIFICATE_SAMPLE.caption).toMatch(/only a sample/);
    expect(CERTIFICATE_SAMPLE.alt).toMatch(/SAMPLE/);
  });

  it("has every picture it names", () => {
    for (const path of [CERTIFICATE_SAMPLE.src, ...PARTNERS.map(({ logo }) => logo)]) expect(existsSync(`public${path}`), path).toBe(true);
  });
});
