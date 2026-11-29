/**
 * Закрытые наборы значений API Adapter Studio в виде const-object enum (`erasableSyntaxOnly`
 * запрещает TypeScript `enum`). Каждый enum — и значение (`ApiContract.V1`), и union-тип.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Версия синтетического контракта API. */
export const ApiContract = { V1: 'v1', V2: 'v2' } as const;
export type ApiContract = ValueOf<typeof ApiContract>;

/** Входящий payload: две версии контракта, повреждённые данные и изменённая семантика. */
export const PayloadVariant = {
  V1: 'v1',
  V2: 'v2',
  DAMAGED: 'damaged',
  V2_DAILY: 'v2-daily',
} as const;
export type PayloadVariant = ValueOf<typeof PayloadVariant>;

/** Смысл количества в v2: на весь период действия или в сутки. Адаптер понимает только первое. */
export const QuotaPeriod = { TOTAL: 'total', DAILY: 'daily' } as const;
export type QuotaPeriod = ValueOf<typeof QuotaPeriod>;

/** Этап, на котором адаптация остановилась. */
export const AdapterStage = { PARSE: 'parse', SEMANTICS: 'semantics' } as const;
export type AdapterStage = ValueOf<typeof AdapterStage>;

/** Слои конвейера от транспорта до исходящего запроса. */
export const AdapterLayer = {
  TRANSPORT: 'transport',
  PARSER: 'parser',
  ADAPTER: 'adapter',
  DOMAIN: 'domain',
  VIEW: 'view',
  REQUEST: 'request',
} as const;
export type AdapterLayer = ValueOf<typeof AdapterLayer>;

/**
 * Состояние слоя относительно базового контракта v1: не изменился, изменён, упал,
 * требует пересмотра (адаптера уже недостаточно) или не выполнялся.
 */
export const LayerState = {
  STABLE: 'stable',
  CHANGED: 'changed',
  FAILED: 'failed',
  REVISE: 'revise',
  SKIPPED: 'skipped',
} as const;
export type LayerState = ValueOf<typeof LayerState>;

/** Коды проблем эксперимента. */
export const AdapterIssueCode = {
  PAYLOAD_INVALID: 'payload-invalid',
  SEMANTICS_UNSUPPORTED: 'semantics-unsupported',
  EDIT_UNAVAILABLE: 'edit-unavailable',
} as const;
export type AdapterIssueCode = ValueOf<typeof AdapterIssueCode>;

/** Синтетические fixtures эксперимента. */
export const AdapterFixture = {
  V1: 'v1',
  V2: 'v2',
  DAMAGED: 'damaged',
  SEMANTIC_DRIFT: 'semantic-drift',
  EDIT: 'edit',
} as const;
export type AdapterFixture = ValueOf<typeof AdapterFixture>;
