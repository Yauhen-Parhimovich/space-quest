import { PlanFormStep, PlanTier } from './form.enums.ts';

/** Порядок шагов конфигурации плана. */
export const PLAN_FORM_STEPS = [
  PlanFormStep.PARAMETERS,
  PlanFormStep.LIMITS,
  PlanFormStep.REVIEW,
] as const;

/** Потолок лимита ресурсов для каждого тарифа. */
export const PLAN_LIMIT_CAPS: Readonly<Record<PlanTier, number>> = {
  [PlanTier.STANDARD]: 20,
  [PlanTier.PREMIUM]: 50,
};

/** Диапазон числовых полей формы. */
export const PLAN_NUMBER_MIN = 1;
export const PLAN_NUMBER_MAX = 60;

/** Максимальная длина имени конфигурации, в том числе после добавления суффикса копии. */
export const PLAN_NAME_MAX_LENGTH = 24;

/** Загрузка (ресурсы / лимит), начиная с которой форма предупреждает, в процентах. */
export const PLAN_USAGE_WARNING_PERCENT = 90;

/** Id синтетической исходной записи для сценариев edit / copy. */
export const PLAN_SOURCE_ID = 'cfg-001';
