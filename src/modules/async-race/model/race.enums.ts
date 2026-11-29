/**
 * Закрытые наборы значений Async Race в виде const-object enum (`erasableSyntaxOnly` запрещает
 * TypeScript `enum`). Каждый enum — и значение (`RaceStrategy.ABORT`), и union-тип.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/**
 * Как клиент обходится с ответами на устаревшие запросы: `baseline` применяет каждый ответ,
 * `latest-wins` отбрасывает ответ, если после него ушёл более новый запрос, `abort` отменяет
 * предыдущий запрос через `AbortController`.
 */
export const RaceStrategy = {
  BASELINE: 'baseline',
  LATEST_WINS: 'latest-wins',
  ABORT: 'abort',
} as const;
export type RaceStrategy = ValueOf<typeof RaceStrategy>;

/** Событие на временной шкале: запрос ушёл, ответ применён, ответ отброшен, запрос отменён. */
export const RaceEventKind = {
  SENT: 'sent',
  APPLIED: 'applied',
  IGNORED: 'ignored',
  ABORTED: 'aborted',
} as const;
export type RaceEventKind = ValueOf<typeof RaceEventKind>;

/** Синтетические fixtures эксперимента. */
export const RaceFixture = {
  IN_ORDER: 'in-order',
  STALE: 'stale',
  LATEST_WINS: 'latest-wins',
  ABORT: 'abort',
} as const;
export type RaceFixture = ValueOf<typeof RaceFixture>;
