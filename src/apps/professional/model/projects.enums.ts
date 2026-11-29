/**
 * Закрытые наборы значений каталога проектов в виде const-object enum (`erasableSyntaxOnly`
 * исключает TypeScript `enum`).
 */

import { CaseKind } from '@modules/content';

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Фильтр каталога; помимо `all` каждое значение — вид кейса, хранится в query `kind`. */
export const CaseFilter = {
  ALL: 'all',
  ENGINEERING: CaseKind.ENGINEERING,
  INDEPENDENT: CaseKind.INDEPENDENT,
} as const;
export type CaseFilter = ValueOf<typeof CaseFilter>;
