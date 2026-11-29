/**
 * Закрытые наборы значений URL State в виде const-object enum (`erasableSyntaxOnly` запрещает
 * TypeScript `enum`). Каждый enum — и значение (`SortKey.TITLE`), и union-тип.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Фильтр по статусу задачи; `all` — без фильтра. */
export const TaskStatus = { ALL: 'all', OPEN: 'open', DONE: 'done' } as const;
export type TaskStatus = ValueOf<typeof TaskStatus>;

export const SortKey = { CREATED: 'created', TITLE: 'title', PRIORITY: 'priority' } as const;
export type SortKey = ValueOf<typeof SortKey>;

export const SortDir = { ASC: 'asc', DESC: 'desc' } as const;
export type SortDir = ValueOf<typeof SortDir>;

/** Как изменение попадает в историю: новой записью или заменой текущей (ввод текста). */
export const HistoryMode = { PUSH: 'push', REPLACE: 'replace' } as const;
export type HistoryMode = ValueOf<typeof HistoryMode>;

/** Проблема разбора ссылки: значение не проходит тип или ключ не известен. */
export const QueryProblemKind = { INVALID: 'invalid', UNKNOWN: 'unknown' } as const;
export type QueryProblemKind = ValueOf<typeof QueryProblemKind>;

/** Синтетические fixtures эксперимента. */
export const UrlFixture = {
  DEFAULT: 'default',
  DEEP_LINK: 'deep-link',
  OUT_OF_RANGE: 'out-of-range',
} as const;
export type UrlFixture = ValueOf<typeof UrlFixture>;
