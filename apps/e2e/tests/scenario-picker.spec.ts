import { test, expect } from "@playwright/test";

test("logged-in user can pick a scenario and see its details", async ({ page }) => {
  const email = `e2e-scenario-${Date.now()}@example.com`;
  const password = "password123";

  await page.goto("/register");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page.getByText(`Logged in as ${email}`)).toBeVisible();

  await page.getByRole("link", { name: "Start a session" }).click();
  await expect(page).toHaveURL("/scenarios");

  await page.getByRole("button", { name: "Job Interview" }).click();
  await expect(page.getByRole("heading", { name: "Job Interview" })).toBeVisible();
  await expect(page.getByText(/Persona: A polite but probing hiring manager\./)).toBeVisible();

  await page.getByRole("button", { name: "B1 — Intermediate" }).click();
  await expect(
    page.getByText("Can deal with most situations while travelling or working."),
  ).toBeVisible();

  await page.getByRole("button", { name: "Strict" }).click();
  await expect(
    page.getByText("Every mistake is corrected and explained right in the chat."),
  ).toBeVisible();
});

test("redirects an anonymous visitor away from /scenarios to /login", async ({ page }) => {
  await page.goto("/scenarios");

  await expect(page).toHaveURL("/login");
});
