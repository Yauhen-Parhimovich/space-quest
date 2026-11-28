/**
 * Closed value sets of the case study page, as const-object enums (`erasableSyntaxOnly` rules out
 * TypeScript `enum`).
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Reading layers of a case; each value is also the URL hash of a deep link (`#explore`). */
export const CaseLayer = {
  BRIEF: 'brief',
  ENGINEERING: 'engineering',
  EXPLORE: 'explore',
} as const;
export type CaseLayer = ValueOf<typeof CaseLayer>;
