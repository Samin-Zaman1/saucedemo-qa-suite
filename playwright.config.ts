import { defineConfig, devices } from '@playwright/test';
import fs from 'fs';
import path from 'path';

/**
 * Read environment variables from .env if present (CI sets them directly).
 */
const envFile = path.resolve(__dirname, '.env');
if (fs.existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

/** API specs don't use a browser, so they run once in their own project. */
const apiSpecs = /-api\.spec\.ts$/;

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Two workers on CI: the site is public and shared, so stay gentle with it. */
  workers: process.env.CI ? 2 : undefined,
  /* HTML report everywhere (published to GitHub Pages from main); inline failure annotations in CI. */
  reporter: process.env.CI ? [['html', { open: 'never' }], ['github']] : 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    baseURL: 'https://www.saucedemo.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    testIdAttribute: 'data-test',
  },

  projects: [
    {
      name: 'api',
      testMatch: apiSpecs,
    },
    {
      name: 'chromium',
      testIgnore: apiSpecs,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testIgnore: apiSpecs,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testIgnore: apiSpecs,
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
