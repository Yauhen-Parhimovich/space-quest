import process from 'node:process';
import { defineConfig, devices } from '@playwright/test';

const isCI = process.env['CI'] === 'true';
const port = 6006;

/**
 * Визуальные регрессионные тесты собранного Storybook (`npm run build:storybook`).
 * Эталоны коммитятся только для Linux (CI и `npm run test:visual:docker` рендерят в
 * официальном образе Playwright); локальные эталоны macOS/Windows в git-ignore.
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
