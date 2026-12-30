import type { LeakRule } from './public-leaks.types.ts';

/** Файлы без текста и PDF-резюме: в нём домен и числа разрешены отдельным решением. */
export const SKIPPED_EXTENSIONS: ReadonlySet<string> = new Set([
  '.avif',
  '.ico',
  '.jpg',
  '.pdf',
  '.png',
  '.webp',
  '.woff2',
]);

/** Единицы внутренних метрик: число перед ними в публичном тексте — утечка. */
const METRIC_UNITS = [
  'репозитори',
  'коммит',
  'маппер',
  'approve',
  'файл',
  'приложени',
  'модул',
  'бренд',
  'сотрудник',
  'разработчик',
  'строк',
  'repositor',
  'repos\\b',
  'commit',
  'mapper',
  'approval',
  'files?\\b',
  'applications?\\b',
  'apps\\b',
  'modules?\\b',
  'brands?\\b',
  'developers?\\b',
  'engineers?\\b',
  'lines\\b',
];

/**
 * Репозиторий публичный, поэтому сами закрытые числа здесь не перечислены: метрики ловятся по
 * форме «число + единица» (между ними допускается одно слово).
 */
export const LEAK_RULES: readonly LeakRule[] = [
  { name: 'source-reference', pattern: /\b(?:AUD|INT):|\bEV-\d|CAREER_TECHNICAL/g },
  // Метка идёт после текста и пробела; `x[A]` в минифицированном коде — обычный доступ по индексу.
  {
    name: 'confidence-label',
    pattern: /[\p{L}\d.,;:)%»`|]\s\[[AIP~?](?:\/[AIP~?])*\]/gu,
  },
  { name: 'editorial-field', pattern: /\b(?:approvalStatus|confidence)\b/g },
  // Имя статуса есть в словарях и перечислении; утечка — запись контента с этим статусом.
  {
    name: 'private-record',
    pattern: /\bstatus["']?:\s*["'`]verified-private|"verified-private"(?=\s*[,\]])/g,
  },
  {
    name: 'internal-metric',
    pattern: new RegExp(
      `(?<![\\d.,])\\d+(?:[–-]\\d+)?\\+?\\s+(?:[\\p{L}-]+\\s+)?(?:${METRIC_UNITS.join('|')})`,
      'giu',
    ),
  },
  { name: 'internal-metric', pattern: /\d\s*тыс\.?\s+строк|\bgit blame\b/giu },
  { name: 'source-map', pattern: /[#@]\s*sourceMappingURL=/g },
];
