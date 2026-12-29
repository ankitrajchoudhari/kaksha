import { expect, type Page } from "@playwright/test";

/** The sample accounts in the demo database. The demo doesn't check passwords. */
const ACCOUNTS = {
  Learner: "learner@kaksha.demo",
  Instructor: "instructor@kaksha.demo",
  Admin: "admin@kaksha.demo",
};

/** Logs out through the account menu, the only way a session ends. */
export async function logOut(page: Page) {
  await page.getByRole("button", { name: /^Account menu for/ }).click();
  await page.getByRole("menuitem", { name: "Log out" }).click();
  await expect(page.getByRole("link", { name: "Sign up free" })).toBeVisible();
}

export async function logInAs(page: Page, account: keyof typeof ACCOUNTS) {
  // Staff have a site of their own, with a login of its own.
  if (account === "Admin") {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(ACCOUNTS.Admin);
    await page.getByLabel("Password").fill("demo");
    await page.getByRole("button", { name: "Log in", exact: true }).click();
    await page.waitForURL(/\/admin$/);
    return;
  }

  // A signed-in person is sent away from /login, so switching accounts means logging out first.
  await page.goto("/");
  const menu = page.getByRole("button", { name: /^Account menu for/ });
  await expect(menu.or(page.getByRole("link", { name: "Sign up free" }))).toBeVisible();
  if (await menu.isVisible()) await logOut(page);

  await page.goto("/login");
  await page.getByLabel("Email").fill(ACCOUNTS[account]);
  await page.getByLabel("Password").fill("demo");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await page.waitForURL(/\/(dashboard|teach)$/);
}
