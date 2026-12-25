import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { logInAs } from "./log-in";

test("a new learner signs up, recharges once and enrols through a partner link", async ({ page }) => {
  await page.goto("/courses/sql-for-people-who-report-numbers?code=PTR-4XW8HB");
  await expect(page.getByText("Partner price, 10% off")).toBeVisible();
  await page.getByRole("button", { name: "Enrol" }).click();
  await page.getByRole("link", { name: "Create an account" }).click();
  await page.getByLabel("Full name").fill("Dev Iyer");
  await page.getByLabel("Email").fill("dev@example.com");
  await page.getByLabel("Password").fill("a-long-password");
  await page.getByRole("button", { name: "Create account" }).click();

  // The code is remembered, and an empty wallet offers a recharge in place of Enrol.
  await expect(page.getByText("You have 0 coins and need 180 more.")).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Recharge your wallet" }).click();

  await page.getByRole("button", { name: /^Recharge/ }).click();
  await page.getByRole("button", { name: "Payment fails" }).click();
  await expect(page.getByText("No coins were added")).toBeVisible();
  await expect(page.getByLabel("Wallet, 0 coins")).toBeVisible();

  await page.getByRole("button", { name: /^Recharge/ }).click();
  await page.getByRole("button", { name: "Payment works" }).click();
  await expect(page.getByLabel("Wallet, 1000 coins")).toBeVisible();

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /INV-/ }).click();
  const invoice = await readFile(await (await download).path());
  expect(invoice.subarray(0, 5).toString()).toBe("%PDF-");

  await page.getByRole("link", { name: "Back to the course" }).click();
  await page.getByRole("button", { name: "Enrol" }).click();
  await expect(page.getByLabel("Name on your certificate")).toHaveValue("Dev Iyer");
  await page.getByRole("button", { name: "Enrol for 180 coins" }).click();
  await expect(page).toHaveURL(/\/learn\//);
  await expect(page.getByLabel("Wallet, 820 coins")).toBeVisible();
});

test("joining a live class marks attendance", async ({ page }) => {
  await logInAs(page, "Learner");
  await page.getByRole("link", { name: "Join class" }).click();
  await expect(page.getByRole("heading", { name: "You're marked present" })).toBeVisible();
  await page.getByRole("link", { name: "Open course room" }).click();
  await expect(page.getByText("Joined 6 of 8")).toBeVisible();
});

test("a recording plays with a watermark", async ({ page }) => {
  await logInAs(page, "Learner");
  await page.goto("/learn/threat-modelling-for-web-teams");
  await page.getByRole("button", { name: /^Watch/ }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("learner@kaksha.demo")).toBeVisible();
  await dialog.getByRole("button", { name: "Play Video" }).click();
  await expect.poll(() => page.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0.3);
});

test("anyone can check a certificate", async ({ page }) => {
  await page.goto("/verify");
  await page.getByLabel("Certificate ID").fill("cert-2026-999999");
  await page.getByRole("button", { name: "Check certificate" }).click();
  await expect(page.getByRole("heading", { name: "Not found" })).toBeVisible();

  await logInAs(page, "Learner");
  await page.goto("/certificates");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PDF" }).click();
  const file = await download;
  expect((await readFile(await file.path())).subarray(0, 5).toString()).toBe("%PDF-");
  await page.goto(`/verify/${file.suggestedFilename().replace(".pdf", "")}`);
  await expect(page.getByRole("heading", { name: "Valid", exact: true })).toBeVisible();
});

test("private pages send visitors to log in, and learners can't open admin", async ({ page }) => {
  await page.goto("/wallet");
  await expect(page).toHaveURL(/\/login\?next=%2Fwallet/);
  await logInAs(page, "Learner");
  await page.goto("/admin");
  await expect(page.getByText("Your account doesn't have access to this page")).toBeVisible();
});
