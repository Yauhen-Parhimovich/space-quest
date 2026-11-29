import { IssueSeverity } from '@modules/lab';

import {
  FormMode,
  PLAN_FORM_STEPS,
  PLAN_LIMIT_CAPS,
  PLAN_NAME_MAX_LENGTH,
  PLAN_USAGE_WARNING_PERCENT,
  PlanFormStep,
  PlanIssueCode,
  RecordStatus,
} from '../model';
import type { FormSchema, PlanValues } from '../model';

/** Загрузка лимита в процентах. */
export function getPlanUsage(values: PlanValues): number {
  return Math.round((values.resources / values.limit) * 100);
}

/** Имя копии: суффикс сохраняется целиком, при нехватке места укорачивается исходное имя. */
export function toCopyName(name: string, suffix: string, maxLength: number): string {
  const base = name
    .trim()
    .slice(0, Math.max(maxLength - suffix.length, 0))
    .trimEnd();
  return `${base}${suffix}`.slice(0, maxLength);
}

/**
 * Схема синтетической конфигурации плана: зависимый потолок лимита по тарифу, инвариант
 * «ресурсы ≤ лимит», запрет правки архивной записи и предупреждение о высокой загрузке.
 */
export function createPlanFormSchema(copySuffix: string): FormSchema<PlanValues, PlanFormStep> {
  return {
    steps: PLAN_FORM_STEPS,
    rules: [
      {
        code: PlanIssueCode.NAME_REQUIRED,
        step: PlanFormStep.PARAMETERS,
        field: 'name',
        severity: IssueSeverity.ERROR,
        test: (values) => values.name.trim() === '',
      },
      {
        code: PlanIssueCode.ARCHIVED_READONLY,
        step: PlanFormStep.PARAMETERS,
        severity: IssueSeverity.ERROR,
        modes: [FormMode.EDIT],
        test: (_values, context) => context.status === RecordStatus.ARCHIVED,
      },
      {
        code: PlanIssueCode.LIMIT_OVER_CAP,
        step: PlanFormStep.LIMITS,
        field: 'limit',
        severity: IssueSeverity.ERROR,
        test: (values) => values.limit > PLAN_LIMIT_CAPS[values.plan],
      },
      {
        code: PlanIssueCode.RESOURCES_OVER_LIMIT,
        step: PlanFormStep.LIMITS,
        field: 'resources',
        severity: IssueSeverity.ERROR,
        test: (values) => values.resources > values.limit,
      },
      {
        code: PlanIssueCode.USAGE_HIGH,
        step: PlanFormStep.LIMITS,
        field: 'resources',
        severity: IssueSeverity.WARNING,
        test: (values) =>
          values.resources <= values.limit && getPlanUsage(values) >= PLAN_USAGE_WARNING_PERCENT,
      },
    ],
    copy: (values) => ({
      ...values,
      name: toCopyName(values.name, copySuffix, PLAN_NAME_MAX_LENGTH),
    }),
  };
}
