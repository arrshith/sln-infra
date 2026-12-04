import { defineConfig, devices } from "@playwright/test";
import { join } from "node:path";

/**
 * Where the admin tests keep their users and sessions. Shared with
 * `tests/admin.spec.ts`, which seeds it: the server reads the file on every
 * request, so a user written here is visible to the running app.
 */
export const adminTestDataFile = join(
  process.cwd(),
  ".admin-data",
  "playwright.json",
);

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 3,
  timeout: 180000,
  expect: { timeout: 10000 },
  reporter: "list",
  use: {
    baseURL: "http://localhost:3100",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    reducedMotion: "reduce",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        ...(process.env.CHROME_EXECUTABLE
          ? { launchOptions: { executablePath: process.env.CHROME_EXECUTABLE } }
          : {}),
      },
    },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    ...(process.env.EDGE_EXECUTABLE
      ? [
          {
            name: "edge",
            use: {
              ...devices["Desktop Edge"],
              launchOptions: { executablePath: process.env.EDGE_EXECUTABLE },
            },
          },
        ]
      : []),
  ],
  webServer: [
    {
      command: "npm run start -- --port 3100",
      url: "http://localhost:3100",
      reuseExistingServer: !process.env.CI,
      timeout: 60000,
      env: {
        // The admin's file store refuses to run in production without this, by
        // design. The suite runs a production build, so it has to opt in — into
        // a throwaway file, never the one a developer has been using.
        ADMIN_ALLOW_FILE_STORE: "1",
        ADMIN_DATA_FILE: adminTestDataFile,
        // The suite drives a production build over http. WebKit drops Secure
        // cookies on http even at localhost, so without this the admin tests
        // would only ever pass in Chromium and Firefox — see session.ts.
        ADMIN_INSECURE_COOKIES: "1",
      },
    },
    {
      command: "npm run start -- --port 3101",
      url: "http://localhost:3101",
      reuseExistingServer: !process.env.CI,
      timeout: 60000,
      env: {
        ENQUIRY_WEBHOOK_URL: "https://example.invalid/test-only",
        ENQUIRY_WEBHOOK_SECRET: "test-only",
      },
    },
  ],
});
