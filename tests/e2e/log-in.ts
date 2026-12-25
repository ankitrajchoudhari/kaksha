import type { Page } from "@playwright/test";

export async function logInAs(page: Page, account: "Learner" | "Instructor" | "Admin") {
  await page.goto("/login");
  await page.getByRole("button", { name: new RegExp(`^${account}`) }).click();
  await page.waitForURL(/\/(dashboard|teach|admin)$/);
}
