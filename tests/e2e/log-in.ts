import type { Page } from "@playwright/test";

/** The sample accounts in the demo database. The demo doesn't check passwords. */
const ACCOUNTS = {
  Learner: "learner@kaksha.demo",
  Instructor: "instructor@kaksha.demo",
  Admin: "admin@kaksha.demo",
};

export async function logInAs(page: Page, account: keyof typeof ACCOUNTS) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(ACCOUNTS[account]);
  await page.getByLabel("Password").fill("demo");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await page.waitForURL(/\/(dashboard|teach|admin)$/);
}
