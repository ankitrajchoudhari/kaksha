import { expect, test } from "@playwright/test";
import { logInAs } from "./log-in";

test("an instructor writes a course and an admin publishes it", async ({ page }) => {
  await logInAs(page, "Instructor");
  await page.getByRole("button", { name: "New course" }).click();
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
  await expect(page.getByText("6 courses")).toBeVisible();

  await logInAs(page, "Admin");
  await expect(page.getByRole("heading", { name: "2 courses waiting for you" })).toBeVisible();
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
  await page.getByRole("link", { name: /^CERT-/ }).click();
  await expect(page.getByRole("heading", { name: "Revoked", exact: true })).toBeVisible();
});

test("an admin makes a partner link and gives free places", async ({ page }) => {
  await logInAs(page, "Admin");
  await page.goto("/admin/partners");
  await page.getByRole("button", { name: "Generate link" }).click();
  await page.getByLabel("Course").selectOption({ label: "Your first team" });
  await page.getByRole("dialog").getByRole("button", { name: "Generate link" }).click();
  await expect(page.getByRole("cell", { name: "Your first team" })).toBeVisible();

  await page.goto("/admin/free-places");
  await page.getByLabel("Course").selectOption({ label: "Your first team" });
  await page.getByLabel("Email addresses").fill("arjun@kaksha.demo, someone@example.com");
  await page.getByLabel("Reason").fill("Volunteers");
  await page.getByRole("button", { name: "Give free places" }).click();
  await expect(page.getByText("1 enrolled, 1 invite sent")).toBeVisible();
});
