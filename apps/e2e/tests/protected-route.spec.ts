import { test, expect } from "@playwright/test";

test("redirects an anonymous visitor away from /profile to /login", async ({ page }) => {
  await page.goto("/profile");

  await expect(page).toHaveURL("/login");
});

test("logged-in user can view /profile, logged-out user is redirected there", async ({ page }) => {
  const email = `e2e-profile-${Date.now()}@example.com`;
  const password = "password123";

  await page.goto("/register");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page.getByText(`Logged in as ${email}`)).toBeVisible();

  await page.getByRole("link", { name: "Profile" }).click();
  await expect(page).toHaveURL("/profile");
  await expect(page.getByText(`Email: ${email}`)).toBeVisible();

  await page.goto("/");
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();

  await page.goto("/profile");
  await expect(page).toHaveURL("/login");
});
