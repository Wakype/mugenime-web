import { defineConfig, devices } from "@playwright/test";
import { APP_PORT } from "./tests/mock/env.mjs";

/** Jalankan `pnpm build:mock` dulu, lalu `pnpm test:e2e`. */
export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 6,
  retries: process.env.CI ? 1 : 0,
  timeout: 30_000,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://127.0.0.1:${APP_PORT}`,
    locale: "id-ID",
    timezoneId: "Asia/Jakarta",
    actionTimeout: 8_000,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "android", use: devices["Pixel 7"] },
    { name: "iphone", use: devices["iPhone 14"] },
  ],
  webServer: {
    command: "node tests/mock/run.mjs start",
    url: `http://127.0.0.1:${APP_PORT}/about`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
