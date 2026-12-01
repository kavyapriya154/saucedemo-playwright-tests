import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

/**
 * Central configuration.
 * BASE_URL lets the same suite run against another environment
 * without changing any code.
 */
export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,           // fail CI if a test.only is left behind
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',
    testIdAttribute: 'data-test',          // SauceDemo exposes data-test hooks
    trace: 'on-first-retry',               // full trace for debugging flaky runs
    screenshot: 'only-on-failure',
    video: 'off',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },

  projects: [
    // Installed Google Chrome / Microsoft Edge (signed browsers – work on
    // Windows machines where Smart App Control blocks downloaded browsers)
    { name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' } },
    // Playwright-bundled browsers (used in CI)
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  ],
});
