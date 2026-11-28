import { fileURLToPath } from 'node:url';

function fromRoot(path: string): string {
  return fileURLToPath(new URL(path, import.meta.url));
}

/** Import aliases shared by Nuxt, Vite and Vitest. Keep in sync with `paths` in tsconfig.base.json. */
export const alias = {
  '@shared': fromRoot('./src/shared'),
  '@modules': fromRoot('./src/modules'),
} as const;
