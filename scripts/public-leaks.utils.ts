import { extname } from 'node:path';

import { LEAK_RULES, SKIPPED_EXTENSIONS } from './public-leaks.constants.ts';
import type { Leak } from './public-leaks.types.ts';

const excerptMargin = 30;

export function checkScannable(file: string): boolean {
  return !SKIPPED_EXTENSIONS.has(extname(file).toLowerCase());
}

/** Ищет в тексте сборки следы внутренней базы: ссылки на источники, метки, закрытые метрики. */
export function findLeaks(text: string): Leak[] {
  return LEAK_RULES.flatMap(({ name, pattern }) =>
    Array.from(text.matchAll(pattern), (match) => ({
      rule: name,
      excerpt: text
        .slice(
          Math.max(0, match.index - excerptMargin),
          match.index + match[0].length + excerptMargin,
        )
        .replaceAll(/\s+/g, ' '),
    })),
  );
}
