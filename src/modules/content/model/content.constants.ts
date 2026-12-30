import { CaseKind, Locale } from './content.enums.ts';

export const DEFAULT_LOCALE = Locale.RU satisfies Locale;

/** Инженерные кейсы используют ID `G-xx`, независимые (личные) — `H-xx`. */
export const CASE_ID_PREFIX = {
  [CaseKind.ENGINEERING]: 'G-',
  [CaseKind.INDEPENDENT]: 'H-',
} as const satisfies Record<CaseKind, string>;

/** Первое знакомство со Space в минутах — длина быстрого маршрута; одна на оба приложения. */
export const SPACE_TOUR_MINUTES = 5;

/** Меньше шагов в челлендже «расставьте шаги» — порядок угадывается с первой попытки. */
export const MIN_CHALLENGE_STEPS = 4;

/** Схема короче — не схема, а подпись. */
export const MIN_SCHEME_STEPS = 3;
