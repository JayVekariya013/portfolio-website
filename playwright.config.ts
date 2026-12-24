import { defineConfig, devices } from "@playwright/test";

const port = 3100;

/** The tests run against a real production build, on a laptop and a phone. */
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    launchOptions: {
      // For a machine that already has a browser.
      executablePath: process.env.CHROMIUM_PATH,
    },
  },
  projects: [
    { name: "laptop", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "phone",
      use: { viewport: { width: 360, height: 740 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
    },
    // The demo and the form in Safari's engine. Only on GitHub, so that running the tests yourself takes one browser.
    ...(process.env.CI
      ? [{ name: "iphone", testMatch: ["demo.spec.ts", "hire.spec.ts"], use: devices["iPhone 15"] }]
      : []),
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  },
});
