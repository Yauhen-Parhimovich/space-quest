import { fileURLToPath } from 'node:url';

function fromRoot(path: string): string {
  return fileURLToPath(new URL(path, import.meta.url));
}

/**
 * Алиасы импортов, общие для Nuxt, Vite и Vitest.
 * Держать в синхроне с `paths` в tsconfig.base.json.
 */
export const alias = {
  '@shared': fromRoot('./src/shared'),
  '@modules': fromRoot('./src/modules'),
} as const;
