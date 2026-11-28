/**
 * Closed value sets of the projects catalogue, as const-object enums (`erasableSyntaxOnly` rules
 * out TypeScript `enum`).
 */

import { CaseKind } from '@modules/content';

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Catalogue filter; besides `all` each value is a case kind and is kept in the `kind` query. */
export const CaseFilter = {
  ALL: 'all',
  ENGINEERING: CaseKind.ENGINEERING,
  INDEPENDENT: CaseKind.INDEPENDENT,
} as const;
export type CaseFilter = ValueOf<typeof CaseFilter>;
