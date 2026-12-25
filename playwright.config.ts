import { defineConfig } from "@playwright/test";

const PORT = 3200;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 45_000,
  workers: 2,
  use: {
    baseURL: `http://localhost:${PORT}`,
    contextOptions: { reducedMotion: "reduce" },
    // Set this to use a browser that is already installed.
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    trace: "retain-on-failure",
  },
  webServer: { command: `npm run build && npm start -- -p ${PORT}`, port: PORT, timeout: 240_000, reuseExistingServer: true },
});
