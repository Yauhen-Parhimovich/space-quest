/**
 * Закрытые наборы значений страницы кейса в виде const-object enum (`erasableSyntaxOnly`
 * исключает TypeScript `enum`).
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Слои чтения кейса; каждое значение — ещё и hash URL глубокой ссылки (`#explore`). */
export const CaseLayer = {
  BRIEF: 'brief',
  ENGINEERING: 'engineering',
  EXPLORE: 'explore',
} as const;
export type CaseLayer = ValueOf<typeof CaseLayer>;
