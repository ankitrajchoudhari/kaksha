import { expect, test } from "@playwright/test";
import { logInAs, logOut } from "./log-in";

const guestLinks = (page: import("@playwright/test").Page) => [
  page.getByRole("link", { name: "Log in", exact: true }),
  page.getByRole("link", { name: "Sign up free", exact: true }),
  page.getByRole("link", { name: "Create a free account", exact: true }),
  page.getByRole("link", { name: "Create your wallet", exact: true }),
];

test("a signed-in learner never sees guest links, from the first paint on", async ({ page }) => {
  await logInAs(page, "Learner");
  // Look at the page as the server sent it and the hint script set it, before React runs.
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-session", "member");
  for (const link of guestLinks(page)) await expect(link).toBeHidden();
  await page.unroute("**/_next/static/chunks/**");

  await page.goto("/");
  await expect(page.getByRole("button", { name: /^Account menu for/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Recharge", exact: true })).toBeVisible();
  for (const link of guestLinks(page)) await expect(link).toBeHidden();
});

test("login and signup send a signed-in person on", async ({ page }) => {
  await logInAs(page, "Learner");
  await page.goto("/login");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/signup");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/login?next=%2Fwallet");
  await expect(page).toHaveURL(/\/wallet$/);
  await page.goto("/login?next=%2F%2Fevil.example");
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("the session survives reloads and page changes, and ends on Log out", async ({ page }) => {
  await logInAs(page, "Learner");
  for (const path of ["/", "/courses", "/wallet", "/dashboard"]) {
    await page.goto(path);
    await page.reload();
    await expect(page.getByRole("button", { name: /^Account menu for/ })).toBeVisible();
  }
  await logOut(page);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-session", "guest");
  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Log in", exact: true })).toBeVisible();
});

test("opening the account menu doesn't move the page or hide the header", async ({ page }) => {
  await logInAs(page, "Learner");
  await page.goto("/");
  await page.mouse.wheel(0, 2000);
  const width = await page.evaluate(() => document.documentElement.clientWidth);
  await page.getByRole("button", { name: /^Account menu for/ }).click();
  await expect(page.getByRole("menuitem", { name: "My classes" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.clientWidth)).toBe(width);
  await expect(page.getByRole("banner")).toBeInViewport();
});
