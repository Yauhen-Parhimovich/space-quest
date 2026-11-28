import { defineConfig, devices } from '@playwright/test'
import process from 'node:process'

const isCI = process.env['CI'] === 'true'

const apps = [
  { name: 'professional', port: 3000 },
  { name: 'universe', port: 4173 },
] as const

export default defineConfig({
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    trace: 'on-first-retry',
  },
  projects: apps.map(({ name, port }) => ({
    name,
    testDir: `apps/${name}/e2e`,
    use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${port}` },
  })),
  webServer: apps.map(({ name, port }) => ({
    command: `npm run preview -w @dev-quest/${name}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !isCI,
  })),
})
