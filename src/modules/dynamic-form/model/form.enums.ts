/**
 * Закрытые наборы значений движка форм в виде const-object enum (`erasableSyntaxOnly`
 * запрещает TypeScript `enum`). Каждый enum — и значение (`FormMode.COPY`), и union-тип.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Сценарий формы: новая запись, правка существующей или копия как новый черновик. */
export const FormMode = { CREATE: 'create', EDIT: 'edit', COPY: 'copy' } as const;
export type FormMode = ValueOf<typeof FormMode>;

/** Статус исходной записи; от него зависят правила сохранения и семантика копирования. */
export const RecordStatus = { DRAFT: 'draft', ACTIVE: 'active', ARCHIVED: 'archived' } as const;
export type RecordStatus = ValueOf<typeof RecordStatus>;

/** Положение шага относительно текущего: пройден, текущий или ещё недоступен. */
export const StepState = { DONE: 'done', CURRENT: 'current', LOCKED: 'locked' } as const;
export type StepState = ValueOf<typeof StepState>;

/** Шаги синтетической конфигурации плана. */
export const PlanFormStep = {
  PARAMETERS: 'parameters',
  LIMITS: 'limits',
  REVIEW: 'review',
} as const;
export type PlanFormStep = ValueOf<typeof PlanFormStep>;

/** Тариф плана; задаёт потолок лимита. */
export const PlanTier = { STANDARD: 'standard', PREMIUM: 'premium' } as const;
export type PlanTier = ValueOf<typeof PlanTier>;

/** Коды правил конфигурации плана. */
export const PlanIssueCode = {
  NAME_REQUIRED: 'name-required',
  ARCHIVED_READONLY: 'archived-readonly',
  LIMIT_OVER_CAP: 'limit-over-cap',
  RESOURCES_OVER_LIMIT: 'resources-over-limit',
  USAGE_HIGH: 'usage-high',
} as const;
export type PlanIssueCode = ValueOf<typeof PlanIssueCode>;

/** Синтетические fixtures эксперимента. */
export const PlanFixture = {
  CREATE: 'create',
  EDIT_ACTIVE: 'edit-active',
  COPY_ACTIVE: 'copy-active',
  OVER_LIMIT: 'over-limit',
  ARCHIVED: 'archived',
} as const;
export type PlanFixture = ValueOf<typeof PlanFixture>;
