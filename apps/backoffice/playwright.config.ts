import { defineConfig } from "@playwright/test";

const port = Number(process.env.BACKOFFICE_TEST_PORT ?? 3201);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL,
    trace: "retain-on-failure",
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
      : {},
  },
  webServer: {
    command: `pnpm exec next dev --hostname 127.0.0.1 --port ${port}`,
    env: { BACKOFFICE_LOCAL_DEMO: "1", BACKOFFICE_ORIGIN: baseURL },
    url: `${baseURL}/articles`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
