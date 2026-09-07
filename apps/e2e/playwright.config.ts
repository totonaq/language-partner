import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  use: {
    baseURL: "http://localhost:5173",
  },
  webServer: [
    {
      command: "pnpm --filter backend dev",
      url: "http://localhost:4000/health",
      reuseExistingServer: !process.env.CI,
      cwd: "../..",
    },
    {
      command: "pnpm --filter frontend dev",
      url: "http://localhost:5173",
      reuseExistingServer: !process.env.CI,
      cwd: "../..",
    },
  ],
});
