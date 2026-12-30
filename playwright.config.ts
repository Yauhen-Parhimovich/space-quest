import process from 'node:process';
import { defineConfig, devices } from '@playwright/test';

import { buildReturningState } from './e2e/space/space.state.ts';

const isCI = process.env['CI'] === 'true';

const apps = [
  { name: 'professional', port: 3000, path: '/' },
  // Space собирается с base `/space/`.
  { name: 'space', port: 4173, path: '/space/' },
] as const;

export default defineConfig({
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    trace: 'on-first-retry',
  },
  projects: apps.map(({ name, port, path }) => ({
    name,
    testDir: `e2e/${name}`,
    use: {
      ...devices['Desktop Chrome'],
      baseURL: `http://localhost:${port}${path}`,
      storageState: buildReturningState(`http://localhost:${port}`),
    },
  })),
  webServer: apps.map(({ name, port, path }) => ({
    command: `npm run preview:${name}`,
    url: `http://localhost:${port}${path}`,
    reuseExistingServer: !isCI,
  })),
});
