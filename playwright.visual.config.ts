import process from 'node:process';
import { defineConfig, devices } from '@playwright/test';

const isCI = process.env['CI'] === 'true';
const port = 6006;

/**
 * Visual regression tests for the built Storybook (`npm run build:storybook`).
 * Baselines are committed for Linux only (CI and `npm run test:visual:docker` render in the
 * official Playwright image); local macOS/Windows baselines are git-ignored.
 */
export default defineConfig({
  testDir: 'e2e/storybook',
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}-{projectName}-{platform}{ext}',
  forbidOnly: isCI,
  retries: 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', maxDiffPixelRatio: 0.001 },
  },
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${port}`,
    colorScheme: 'dark',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true } },
  ],
  webServer: {
    command: 'npm run preview:storybook',
    url: `http://localhost:${port}`,
    reuseExistingServer: !isCI,
  },
});
