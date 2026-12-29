import { expect, test } from "@playwright/test";
import { logInAs } from "./log-in";

test("an instructor writes a course and an admin publishes it", async ({ page }) => {
  await logInAs(page, "Instructor");
  await page.getByRole("button", { name: "New workshop" }).click();
  const submit = page.getByRole("button", { name: "Submit for approval" });
  await expect(submit).toBeDisabled();

  await page.getByLabel("Title", { exact: true }).fill("Reading a network capture");
  await page.getByLabel("Short description").fill("See what really crossed the wire.");
  await page.getByRole("button", { name: "Add module" }).click();
  await page.getByLabel("Module 1", { exact: true }).fill("Packets");
  await page.getByLabel("Topics").fill("Headers\nHandshakes");
  await page.getByRole("button", { name: "Add every Saturday and Sunday" }).click();
  await expect(page.getByText("8 classes, 16 hours")).toBeVisible();
  await expect(page.getByLabel("CPE credits")).toHaveValue("16");
  await page.getByRole("button", { name: "Add link" }).click();
  await page.getByLabel("Label").fill("Notes");
  await page.getByLabel("Address").fill("https://example.com/notes");
  await expect(page.getByText("All changes saved")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Module 1", { exact: true })).toHaveValue("Packets");
  await submit.click();
  await expect(page.getByText("Sent for approval")).toBeVisible();

  await page.goto("/courses");
  await expect(page.getByText("6 workshops")).toBeVisible();

  await logInAs(page, "Admin");
  await expect(page.getByRole("heading", { name: "2 workshops waiting for you" })).toBeVisible();
  await page.getByRole("listitem").filter({ hasText: "Reading a network capture" }).getByRole("link", { name: "Review" }).click();
  await page.getByRole("button", { name: "Approve and publish" }).click();
  await expect(page).toHaveURL(/\/admin\/approvals$/);
  await page.goto("/courses");
  await expect(page.getByRole("link", { name: "Reading a network capture" })).toBeVisible();
});

test("settings change the site, and the change is in the audit log", async ({ page }) => {
  await logInAs(page, "Admin");
  await page.goto("/admin/settings");
  await page.getByLabel("Recharge amount in rupees").fill("1500");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText("Settings saved")).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /₹1,500 puts/ })).toBeVisible();
  await page.goto("/admin/audit");
  await expect(page.getByText("1000 to 1500")).toBeVisible();
});

test("a revoked certificate says so", async ({ page }) => {
  await logInAs(page, "Admin");
  await page.goto("/admin/certificates");
  await page.getByRole("button", { name: "Revoke", exact: true }).click();
  await page.getByLabel("Reason").fill("Issued to the wrong person");
  await page.getByRole("button", { name: "Revoke certificate" }).click();
  await expect(page.getByText("Certificate revoked")).toBeVisible();
  await page.getByRole("link", { name: /^DT-/ }).click();
  await expect(page.getByRole("heading", { name: "Revoked", exact: true })).toBeVisible();
});

test("an admin makes a partner link and gives free places", async ({ page }) => {
  await logInAs(page, "Admin");
  await page.goto("/admin/partners");
  await page.getByRole("button", { name: "Generate link" }).click();
  await page.getByLabel("Workshop").selectOption({ label: "Your first team" });
  await page.getByRole("dialog").getByRole("button", { name: "Generate link" }).click();
  await expect(page.getByRole("cell", { name: "Your first team" })).toBeVisible();

  await page.goto("/admin/free-places");
  await page.getByLabel("Workshop").selectOption({ label: "Your first team" });
  await page.getByLabel("Email addresses").fill("arjun@kaksha.demo, someone@example.com");
  await page.getByLabel("Reason").fill("Volunteers");
  await page.getByRole("button", { name: "Give free places" }).click();
  await expect(page.getByText("1 enrolled, 1 invite sent")).toBeVisible();
});

test("a learner's feedback goes live with one button", async ({ page }) => {
  await logInAs(page, "Learner");
  await page.getByRole("link", { name: "Tell us how it was" }).first().click();
  await page.getByText("You finished it. How was it?").waitFor();
  await page.getByRole("radio", { name: "5 out of 5: Very good" }).check({ force: true });
  await page.getByLabel("What was good, and what could be better?").fill("I use it at work every week.");
  await page.getByLabel("You may show this on the website with my name.").check();
  await page.getByRole("button", { name: "Send feedback" }).click();
  await expect(page.getByText("Thank you for your feedback")).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("Very useful")).toBeVisible();
  await expect(page.getByText("I use it at work every week.")).toHaveCount(0);

  await logInAs(page, "Admin");
  await page.goto("/admin/feedback");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("row", { name: /I use it at work/ }).getByText("Live")).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("I use it at work every week.")).toBeVisible();
});

test("an admin adds a workshop with a picture and a home banner, and sets its budget", async ({ page }) => {
  await logInAs(page, "Admin");
  await page.goto("/admin/courses");
  await page.getByRole("button", { name: "New workshop" }).click();
  await page.getByLabel("Title", { exact: true }).fill("Passkeys from scratch");
  await page.getByLabel("Short description").fill("Replace passwords in one weekend.");
  await page.getByLabel("Kabir").first().check();
  await page.getByRole("button", { name: "Add module" }).click();
  await page.getByLabel("Module 1", { exact: true }).fill("Keys");
  await page.getByLabel("Topics").fill("Signing");
  await page.getByRole("button", { name: "Add every Saturday and Sunday" }).click();
  await page.getByRole("button", { name: "Add link" }).click();
  await page.getByLabel("Label").fill("Notes");
  await page.getByLabel("Address").fill("https://example.com/notes");
  await page.getByLabel("Workshop picture: choose a file").setInputFiles("public/images/share.jpg");
  await expect(page.getByAltText("The chosen picture")).toHaveAttribute("src", /^data:image\/webp/);
  await page.getByRole("switch", { name: /Show on the home banner/ }).click();
  await page.getByRole("button", { name: "Publish now" }).click();
  await expect(page).toHaveURL(/\/admin\/courses$/);
  await expect(page.getByRole("switch", { name: "Passkeys from scratch on the home banner" })).toBeChecked();

  await page.goto("/admin/budgets");
  await page.getByRole("button", { name: "Budget for Passkeys from scratch" }).click();
  await page.getByLabel("Budget in rupees").fill("20000");
  await page.getByRole("button", { name: "Add cost" }).click();
  await page.getByLabel("Cost 1", { exact: true }).fill("Instructor fee");
  await page.getByLabel("Rupees", { exact: true }).fill("12000");
  await page.getByRole("button", { name: "Save budget" }).click();
  await expect(page.getByRole("row", { name: /Passkeys from scratch/ })).toContainText("₹8,000");

  await page.goto("/courses/passkeys-from-scratch");
  await expect(page.getByRole("heading", { level: 1, name: "Passkeys from scratch" })).toBeVisible();
  await expect(page.locator("main img[src^='data:image/webp']").first()).toBeVisible();
});

test("a coupon cuts the price on the site", async ({ page }) => {
  await logInAs(page, "Admin");
  await page.goto("/admin/coupons");
  await page.getByRole("button", { name: "New coupon" }).click();
  await page.getByLabel("Code", { exact: true }).fill("newyear");
  await page.getByLabel("Workshop").selectOption({ label: "Your first team" });
  await page.getByLabel("Percent off").fill("20");
  await page.getByRole("button", { name: "Save coupon" }).click();
  await expect(page.getByRole("row", { name: /NEWYEAR/ })).toContainText("144");
  await page.goto("/courses/your-first-team");
  await expect(page.getByText("Coupon NEWYEAR, 20% off")).toBeVisible();
  await expect(page.locator("#enrol s")).toContainText("180");
});

test("an admin puts a Canva banner on the home page and renames a slide's button", async ({ page }) => {
  await logInAs(page, "Admin");
  await page.goto("/admin/promotions");
  await page.getByRole("button", { name: "New banner" }).click();
  await page.getByLabel("Banner picture: choose a file").setInputFiles("public/images/share.jpg");
  await expect(page.getByAltText("The banner as it will be saved")).toHaveAttribute("src", /^data:image\/webp/);
  await page.getByLabel("What the banner says").fill("Holi weekend");
  await page.getByLabel("Words on the button").fill("Book my seat");
  await page.getByLabel("Button goes to").selectOption({ label: "Your first team" });
  await page.getByRole("button", { name: "Create banner" }).click();
  await expect(page.getByText("Banner created")).toBeVisible();

  const slide = page.getByRole("listitem").filter({ hasText: "Join our next workshop" }).first();
  await slide.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Words on the button").fill("Pick a class");
  await page.getByRole("button", { name: "Save changes" }).click();

  await page.goto("/");
  await expect(page.getByRole("link", { name: "Pick a class", includeHidden: true })).toHaveAttribute("href", "/#timetable");
  await expect(page.getByRole("link", { name: "Book my seat", includeHidden: true })).toHaveAttribute("href", "/courses/your-first-team");
  await expect(page.getByRole("button", { name: "Pause" })).toHaveCount(0);
});

test("an error on the user site shows on the system health page", async ({ page }) => {
  await page.goto("/courses");
  await expect(page.getByRole("article").first()).toBeVisible();
  await page.evaluate(() => void setTimeout(() => { throw new TypeError("Test fault"); }, 0));
  await logInAs(page, "Admin");
  await page.goto("/admin/health");
  await expect(page.getByText("The site is working")).toBeVisible();
  const row = page.getByRole("listitem").filter({ hasText: "TypeError: Test fault" });
  await expect(row).toContainText("User site, page /courses");
  await row.getByRole("button", { name: "Mark as fixed" }).click();
  await expect(row.getByText("Fixed", { exact: true })).toBeVisible();
});
