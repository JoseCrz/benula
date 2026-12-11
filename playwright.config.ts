import { defineConfig } from "@playwright/test";

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;

// Frozen dataset: the baselines only stay valid while nobody edits it.
const FROZEN_DATASET = "development";

const VISUAL_TESTS = /visual\/.*\.spec\.ts/;

export default defineConfig({
  testDir: "e2e",
  // Baselines are deliberately untracked (/temp is git-ignored).
  snapshotPathTemplate:
    "temp/visual-baselines/{testFileDir}/{testFileName}-snapshots/{arg}{-projectName}{-snapshotSuffix}{ext}",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 120_000,
  reporter: [["list"], ["html", { open: "never" }]],
  expect: {
    timeout: 15_000,
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: 0.001,
    },
  },
  use: {
    baseURL: BASE_URL,
    timezoneId: "America/Mexico_City",
    locale: "es-MX",
    browserName: "chromium",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "mobile",
      testMatch: VISUAL_TESTS,
      use: { viewport: { width: 390, height: 844 } },
    },
    {
      name: "small",
      testMatch: VISUAL_TESTS,
      use: { viewport: { width: 600, height: 900 } },
    },
    {
      name: "tablet",
      testMatch: VISUAL_TESTS,
      use: { viewport: { width: 1024, height: 768 } },
    },
    {
      name: "desktop",
      testMatch: [VISUAL_TESTS, /smoke\.spec\.ts/],
      use: { viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 600_000,
    // NEXT_PUBLIC_* values are inlined at build time, so the override must reach `next build`;
    // process env wins over .env.local, which still provides the other Sanity vars.
    env: { NEXT_PUBLIC_SANITY_DATASET: FROZEN_DATASET },
  },
});
