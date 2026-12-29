import process from 'node:process';
import { defineConfig, devices } from '@playwright/test';

import { buildReturningState } from './e2e/space/space.state.ts';

const isCI = process.env['CI'] === 'true';

const apps = [
  { name: 'professional', port: 3000, path: '/' },
  // Space собирается с base `/space/`.
  { name: 'space', port: 4173, path: '/space/' },
] as const;

const viewports = [
  { name: 'desktop', viewport: { width: 1280, height: 800 }, isMobile: false },
  { name: 'mobile', viewport: { width: 390, height: 844 }, isMobile: true },
] as const;

/**
 * Визуальные снапшоты ключевых экранов собранных приложений (`npm run build`).
 * Эталоны коммитятся только для Linux (CI и `npm run test:screens:docker` рендерят в
 * официальном образе Playwright); локальные эталоны macOS/Windows в git-ignore.
 * WebGL выключен: 3D-сцена зависит от GPU и не даёт стабильных пикселей, снимаем эталонный 2D.
 */
export default defineConfig({
  testDir: 'e2e/screens',
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}-{projectName}-{platform}{ext}',
  forbidOnly: isCI,
  retries: 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', maxDiffPixelRatio: 0.001 },
  },
  projects: apps.flatMap(({ name, port, path }) =>
    viewports.map(({ name: device, viewport, isMobile }) => ({
      name: `${name}-${device}`,
      testMatch: `${name}.spec.ts`,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: `http://localhost:${port}${path}`,
        storageState: buildReturningState(`http://localhost:${port}`),
        viewport,
        isMobile,
        reducedMotion: 'reduce',
        launchOptions: { args: ['--disable-3d-apis'] },
      },
    })),
  ),
  webServer: apps.map(({ name, port, path }) => ({
    command: `npm run preview:${name}`,
    url: `http://localhost:${port}${path}`,
    reuseExistingServer: !isCI,
  })),
});
