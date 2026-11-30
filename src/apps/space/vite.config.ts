import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

import { alias } from '../../../aliases.ts';

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  // Space деплоится рядом с Professional, в `/space/`.
  base: '/space/',
  plugins: [vue()],
  resolve: { alias },
  build: {
    outDir: fileURLToPath(new URL('../../../dist/space', import.meta.url)),
    emptyOutDir: true,
  },
  test: {
    name: 'space',
    environment: 'happy-dom',
    include: ['**/*.test.ts'],
  },
});
