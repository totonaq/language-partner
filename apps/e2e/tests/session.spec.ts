import { test, expect } from "@playwright/test";

test("create a session and have a live streamed conversation with the AI partner", async ({
  page,
}) => {
  const email = `e2e-conversation-${Date.now()}@example.com`;
  const password = "password123";

  await page.goto("/register");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page.getByText(`Logged in as ${email}`)).toBeVisible();

  await page.getByRole("link", { name: "Start a session" }).click();
  await expect(page).toHaveURL("/scenarios");

  await page.getByRole("button", { name: "Ordering at a Coffee Shop" }).click();
  await page.getByRole("button", { name: "B1 — Intermediate" }).click();
  await page.getByRole("button", { name: "Moderate" }).click();

  await page.getByRole("button", { name: "Start session" }).click();
  await expect(page).toHaveURL(/\/session\/.+/);
  await expect(page.getByRole("heading", { name: "Ordering at a Coffee Shop" })).toBeVisible();

  await page.getByLabel("Message").fill("Hi! I would like a large latte, please.");
  await page.getByRole("button", { name: "Send" }).click();

  // The reply streams in live — "Partner:" text can appear from the very
  // first delta, well before the server finishes and persists the full
  // reply. Wait for the Send button to read "Send" again (not "Sending...")
  // — that only happens once streamChatReply's fetch has fully resolved,
  // which the server only allows after it has already saved the complete
  // assistant message (it writes the closing SSE frame after that save).
  await expect(page.getByText("You: Hi! I would like a large latte, please.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Send" })).toBeEnabled({ timeout: 20000 });

  // Reload — the conversation so far must survive from the database, not
  // just from in-memory component state.
  const url = page.url();
  await page.reload();
  await expect(page).toHaveURL(url);
  await expect(page.getByText("You: Hi! I would like a large latte, please.")).toBeVisible();
  await expect(page.getByText(/^Partner:/)).toBeVisible();
});
