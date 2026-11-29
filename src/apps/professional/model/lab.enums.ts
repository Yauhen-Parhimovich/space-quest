/** Закрытые наборы значений каталога лаборатории (const-object enum, `erasableSyntaxOnly`). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Статус записи: `demo` — песочница работает, `planned` — эксперимент только запланирован. */
export const LabEntryStatus = { DEMO: 'demo', PLANNED: 'planned' } as const;
export type LabEntryStatus = ValueOf<typeof LabEntryStatus>;

/** Фильтр каталога; помимо `all` каждое значение — статус записи, хранится в query `status`. */
export const LabFilter = {
  ALL: 'all',
  DEMO: LabEntryStatus.DEMO,
  PLANNED: LabEntryStatus.PLANNED,
} as const;
export type LabFilter = ValueOf<typeof LabFilter>;

/** Реализованные песочницы; у каждой своя обвязка в `components/lab`. */
export const LabDemo = {
  API_ADAPTER: 'api-adapter',
  PLAN_FORM: 'plan-form',
  CONTRACT_DRIFT: 'contract-drift',
  ASYNC_RACE: 'async-race',
  MAPPER: 'mapper-round-trip',
  WIDGET: 'framework-agnostic-ui',
  URL_STATE: 'url-state',
  MATRIX: 'matrix-invariants',
} as const;
export type LabDemo = ValueOf<typeof LabDemo>;
