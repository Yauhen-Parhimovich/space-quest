/** Запросы поиска по мере ввода: сначала префикс, затем полное слово. */
export const RACE_QUERIES: readonly string[] = ['ap', 'apple'];

/** Синтетический каталог, по которому «сервер» ищет по префиксу. */
export const SEARCH_CATALOG: readonly string[] = [
  'apex',
  'api',
  'apple',
  'apple pie',
  'applet',
  'apply',
  'apricot',
];

/** Границы искусственной задержки ответа и интервала между запросами, мс. */
export const RACE_DELAY = { MIN: 100, MAX: 2000, STEP: 100 } as const;
export const RACE_INTERVAL = { MIN: 100, MAX: 1000, STEP: 100 } as const;
