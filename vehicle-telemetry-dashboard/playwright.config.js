// @ts-check
const { defineConfig } = require("@playwright/test");

const isCI = Boolean(process.env.CI);

module.exports = defineConfig({
  testDir: "./tests/e2e",
  outputDir: "test-results",
  timeout: 45_000,
  fullyParallel: false,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:4173",
    browserName: "chromium",
    ...(isCI ? {} : { channel: "msedge" }),
    headless: true,
    screenshot: "on",
    video: "on",
    trace: "on-first-retry",
  },
  webServer: {
    command: "npx http-server \"c:/Users/jkl1cob/Desktop/Automation/Github Copilot Training/vehicle-telemetry-dashboard\" -p 4173 -c-1 --silent",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
