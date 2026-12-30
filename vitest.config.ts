import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

import { alias } from './aliases.ts';
import { vueCompilerOptions } from './vueCompiler.ts';

export default defineConfig({
  resolve: { alias },
  test: {
    projects: [
      {
        extends: true,
        // Модули зависят друг от друга только через публичный index, который тянет и .vue —
        // плагин нужен для импорта, компоненты в unit-тестах не монтируются.
        plugins: [vue({ template: { compilerOptions: vueCompilerOptions } })],
        test: {
          name: 'unit',
          environment: 'node',
          include: [
            'scripts/**/*.test.ts',
            'src/{shared,modules}/**/*.test.ts',
            'src/apps/professional/model/**/*.test.ts',
          ],
          exclude: ['src/shared/ui/**', 'src/modules/*/{components,composables}/**'],
        },
      },
      {
        extends: true,
        plugins: [vue({ template: { compilerOptions: vueCompilerOptions } })],
        test: {
          name: 'ui',
          environment: 'happy-dom',
          include: [
            'src/shared/ui/**/*.test.ts',
            'src/modules/*/{components,composables}/**/*.test.ts',
          ],
        },
      },
      {
        extends: true,
        plugins: [vue({ template: { compilerOptions: vueCompilerOptions } })],
        // `~` — srcDir Nuxt. Глобальные composables Nuxt (`useI18n`) тесты подменяют `vi.stubGlobal`.
        resolve: {
          alias: { '~': fileURLToPath(new URL('./src/apps/professional', import.meta.url)) },
        },
        test: {
          name: 'professional',
          environment: 'happy-dom',
          include: ['src/apps/professional/components/**/*.test.ts'],
        },
      },
      'src/apps/space/vite.config.ts',
    ],
    passWithNoTests: false,
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'lcov'],
      include: ['src/**/*.{ts,vue}'],
      exclude: ['**/*.config.ts', '**/*.d.ts'],
      // Пороги — замер 26.12.2026, округлённый вниз; только поднимать. Порог считается по сумме
      // файлов под маской. Непокрытые `.vue` v8 считает пустыми, поэтому порог по компонентам
      // охраняет только те, у которых уже есть тесты.
      thresholds: {
        'src/modules/**': { statements: 89, branches: 85, functions: 91, lines: 89 },
        'src/apps/space/**/*.utils.ts': { statements: 98, branches: 94, functions: 99, lines: 98 },
        'src/apps/professional/{model,components}/**': {
          statements: 100,
          branches: 94,
          functions: 100,
          lines: 100,
        },
      },
    },
  },
});
