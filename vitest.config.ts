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
      'src/apps/universe/vite.config.ts',
    ],
    passWithNoTests: false,
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'lcov'],
      include: ['src/**/*.{ts,vue}'],
      exclude: ['**/*.config.ts', '**/*.d.ts'],
    },
  },
});
