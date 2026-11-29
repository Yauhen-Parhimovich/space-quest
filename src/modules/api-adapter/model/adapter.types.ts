import type {
  AdapterFixture,
  AdapterIssueCode,
  AdapterLayer,
  AdapterStage,
  ApiContract,
  LayerState,
  PayloadVariant,
} from './adapter.enums.ts';
import type { AllocationV1Dto, AllocationV2Dto } from './payload.schema.ts';

export type AllocationLimit = {
  category: string;
  quantity: number;
};

/**
 * Доменная модель — одинаковая для любого контракта. Нормализована: дата без времени
 * (`YYYY-MM-DD`, UTC), лимиты отсортированы по категории, нулевых лимитов нет.
 */
export type Allocation = {
  id: string;
  title: string;
  validFrom: string;
  limits: readonly AllocationLimit[];
};

/** Проблема входящих данных: путь к полю, что ожидалось и что пришло. */
export type PayloadProblem = {
  path: string;
  expected: string;
  received: string;
};

export type AdapterFailure = {
  stage: AdapterStage;
  problems: readonly PayloadProblem[];
};

/** Итог адаптации: доменная модель или причина отказа — без исключений. */
export type AdapterResult =
  { ok: true; allocation: Allocation } | { ok: false; failure: AdapterFailure };

/** Исходящий запрос в формате выбранного контракта. */
export type AdapterRequest =
  | { contract: typeof ApiContract.V1; body: AllocationV1Dto }
  | { contract: typeof ApiContract.V2; body: AllocationV2Dto };

/** Строка таблицы — view model поверх доменной модели. */
export type AllocationRow = AllocationLimit & {
  /** Значение изменено в режиме редактирования. */
  edited: boolean;
};

export type LayerStatus = {
  layer: AdapterLayer;
  state: LayerState;
};

/** Вход эксперимента: входящий payload, контракт запроса и правка одной категории. */
export type ApiAdapterInput = {
  variant: PayloadVariant;
  target: ApiContract;
  editing: boolean;
  category: string;
  quantity: number;
};

export type ApiAdapterOutput = {
  variant: PayloadVariant;
  /** Входящий JSON как есть. */
  payload: unknown;
  result: AdapterResult;
  rows: readonly AllocationRow[];
  /** `null`, если доменной модели нет. */
  request: AdapterRequest | null;
  layers: readonly LayerStatus[];
};

type AdapterFieldTexts = { label: string; hint?: string };

/** Тексты эксперимента; приложение передаёт их уже локализованными. */
export type ApiAdapterTexts = {
  fields: Readonly<Record<keyof ApiAdapterInput, AdapterFieldTexts>>;
  variants: Readonly<Record<PayloadVariant, string>>;
  contracts: Readonly<Record<ApiContract, string>>;
  fixtures: Readonly<Record<AdapterFixture, { label: string; description?: string }>>;
  issues: Readonly<Record<AdapterIssueCode, string>>;
};
