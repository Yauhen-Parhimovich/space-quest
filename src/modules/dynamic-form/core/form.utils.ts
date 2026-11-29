import { IssueSeverity } from '@modules/lab';

import { FormMode, RecordStatus, StepState } from '../model';
import type {
  FormContext,
  FormEvaluation,
  FormRecord,
  FormRule,
  FormSchema,
  FormState,
  FormValues,
  FormViolation,
  StepProgress,
} from '../model';

function checkRuleActive<TValues extends FormValues, TStep extends string>(
  rule: FormRule<TValues, TStep>,
  mode: FormMode,
): boolean {
  return rule.modes === undefined || rule.modes.includes(mode);
}

/** Нарушенные правила формы в порядке их объявления. */
function getViolations<TValues extends FormValues, TStep extends string>(
  schema: FormSchema<TValues, TStep>,
  values: TValues,
  context: FormContext,
): Array<FormViolation<TStep>> {
  return schema.rules
    .filter((rule) => checkRuleActive(rule, context.mode) && rule.test(values, context))
    .map(({ code, step, field, severity }) =>
      field === undefined ? { code, step, severity } : { code, step, field, severity },
    );
}

function countErrors<TStep extends string>(
  violations: ReadonlyArray<FormViolation<TStep>>,
  step: TStep,
): number {
  return violations.filter(
    (violation) => violation.step === step && violation.severity === IssueSeverity.ERROR,
  ).length;
}

function getStepState(index: number, currentIndex: number): StepState {
  if (index < currentIndex) {
    return StepState.DONE;
  }
  return index === currentIndex ? StepState.CURRENT : StepState.LOCKED;
}

/**
 * Проверяет форму целиком и вычисляет реальный шаг: переход вперёд разрешён, только если на
 * всех предыдущих шагах нет ошибок (межполевые инварианты проверяются до перехода).
 * Неизвестный шаг трактуется как первый.
 */
export function evaluateForm<TValues extends FormValues, TStep extends string>(
  schema: FormSchema<TValues, TStep>,
  state: FormState<TValues, TStep>,
): FormEvaluation<TStep> {
  const violations = getViolations(schema, state.values, state);
  const requestedIndex = Math.max(schema.steps.indexOf(state.step), 0);
  const errors = schema.steps.map((step) => countErrors(violations, step));
  const firstInvalid = errors.findIndex((count) => count > 0);
  const currentIndex =
    firstInvalid === -1 ? requestedIndex : Math.min(requestedIndex, firstInvalid);
  const steps = schema.steps.map((id, index): StepProgress<TStep> => ({
    id,
    state: getStepState(index, currentIndex),
    errors: errors[index] ?? 0,
  }));
  const lastIndex = schema.steps.length - 1;
  return {
    step: schema.steps[currentIndex] ?? schema.steps[0],
    blocked: currentIndex < requestedIndex,
    steps,
    violations,
    canSubmit: firstInvalid === -1 && currentIndex === lastIndex,
  };
}

/**
 * Запись к сохранению по сценарию: create — новая запись-черновик; edit — та же запись с её
 * статусом; copy — новая запись-черновик со значениями из `schema.copy`, статус источника
 * не переносится.
 */
export function buildRecord<TValues extends FormValues, TStep extends string>(
  schema: FormSchema<TValues, TStep>,
  state: FormState<TValues, TStep>,
  sourceId: string,
): FormRecord<TValues> {
  if (state.mode === FormMode.EDIT) {
    return { id: sourceId, status: state.status, values: state.values };
  }
  const values =
    state.mode === FormMode.COPY && schema.copy !== undefined
      ? schema.copy(state.values)
      : state.values;
  return { id: null, status: RecordStatus.DRAFT, values };
}
