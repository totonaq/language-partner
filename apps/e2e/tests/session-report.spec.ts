import { test, expect } from "@playwright/test";

test("end a session and view its generated report", async ({ page }) => {
  const email = `e2e-report-${Date.now()}@example.com`;
  const password = "password123";

  await page.goto("/register");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page.getByText(`Logged in as ${email}`)).toBeVisible();

  await page.getByRole("link", { name: "Start a session" }).click();
  await page.getByRole("button", { name: "Ordering at a Coffee Shop" }).click();
  await page.getByRole("button", { name: "B1 — Intermediate" }).click();
  await page.getByRole("button", { name: "Moderate" }).click();
  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page).toHaveURL(/\/session\/[^/]+$/);

  await page.getByLabel("Message").fill("Hi! I want coffee please, the large one.");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("button", { name: "Send" })).toBeEnabled({ timeout: 20000 });

  await page.getByRole("button", { name: "End session" }).click();
  await expect(page).toHaveURL(/\/session\/[^/]+\/report$/, { timeout: 30000 });

  await expect(page.getByRole("heading", { name: "Session report" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Focus for next time" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "New vocabulary" })).toBeVisible();
});
