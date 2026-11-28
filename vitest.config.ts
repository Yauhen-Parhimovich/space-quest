import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: ['apps/universe', 'contracts/*', 'packages/*', 'modules/*/*'],
    passWithNoTests: false,
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'lcov'],
      exclude: ['**/*.config.ts', '**/e2e/**', '**/harness/**'],
    },
  },
})
