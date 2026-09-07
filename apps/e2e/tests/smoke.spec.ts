import { test, expect } from "@playwright/test";

test("home page shows the hero call to action", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Get started" })).toBeVisible();
});
