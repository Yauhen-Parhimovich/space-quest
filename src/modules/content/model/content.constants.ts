import { CaseKind, Locale } from './content.enums.ts';

export const DEFAULT_LOCALE = Locale.RU satisfies Locale;

/** Engineering cases use `G-xx` IDs, independent (personal) cases use `H-xx`. */
export const CASE_ID_PREFIX = {
  [CaseKind.ENGINEERING]: 'G-',
  [CaseKind.INDEPENDENT]: 'H-',
} as const satisfies Record<CaseKind, string>;
