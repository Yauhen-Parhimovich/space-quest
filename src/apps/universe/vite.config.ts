import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

import { alias } from '../../../aliases.ts';

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  // Universe деплоится рядом с Professional, в `/universe/`.
  base: '/universe/',
  plugins: [vue()],
  resolve: { alias },
  build: {
    outDir: fileURLToPath(new URL('../../../dist/universe', import.meta.url)),
    emptyOutDir: true,
  },
  test: {
    name: 'universe',
    environment: 'happy-dom',
    include: ['**/*.test.ts'],
  },
});
