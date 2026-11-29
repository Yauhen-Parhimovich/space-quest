import process from 'node:process';
import { defineConfig, devices } from '@playwright/test';

const isCI = process.env['CI'] === 'true';

const apps = [
  { name: 'professional', port: 3000, path: '/' },
  // Universe собирается с base `/universe/`.
  { name: 'universe', port: 4173, path: '/universe/' },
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
    use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${port}${path}` },
  })),
  webServer: apps.map(({ name, port, path }) => ({
    command: `npm run preview:${name}`,
    url: `http://localhost:${port}${path}`,
    reuseExistingServer: !isCI,
  })),
});
