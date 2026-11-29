import { ControlKind } from '@modules/lab';
import type {
  ExperimentDefinition,
  ExperimentFixture,
  ExperimentIssue,
  SelectControl,
} from '@modules/lab';

import { buildRecord, createPlanFormSchema, evaluateForm, getPlanUsage } from '../core';
import {
  FormMode,
  PLAN_FORM_STEPS,
  PLAN_LIMIT_CAPS,
  PLAN_NAME_MAX_LENGTH,
  PLAN_NUMBER_MAX,
  PLAN_NUMBER_MIN,
  PLAN_SOURCE_ID,
  PlanFixture,
  PlanFormStep,
  PlanIssueCode,
  PlanTier,
  RecordStatus,
} from '../model';
import type {
  FormState,
  FormViolation,
  PlanFormInput,
  PlanFormOutput,
  PlanFormTexts,
  PlanValues,
} from '../model';

type PlanFormSelectKey = 'mode' | 'status' | 'step' | 'plan';

function buildSelect<TValue extends string>(
  id: PlanFormSelectKey,
  texts: PlanFormTexts,
  values: readonly TValue[],
  optionLabels: Readonly<Record<TValue, string>>,
): SelectControl<PlanFormInput> {
  return {
    kind: ControlKind.SELECT,
    id,
    ...texts.fields[id],
    options: values.map((value) => ({ value, label: optionLabels[value] })),
  };
}

function buildFixtures(
  texts: PlanFormTexts,
): ExperimentDefinition<PlanFormInput, PlanFormOutput>['fixtures'] {
  const team: PlanValues = {
    name: 'Team space',
    plan: PlanTier.PREMIUM,
    resources: 30,
    limit: 40,
  };
  function build(id: PlanFixture, input: PlanFormInput): ExperimentFixture<PlanFormInput> {
    return { id, ...texts.fixtures[id], input };
  }
  return [
    build(PlanFixture.CREATE, {
      mode: FormMode.CREATE,
      status: RecordStatus.DRAFT,
      step: PlanFormStep.PARAMETERS,
      name: 'Starter',
      plan: PlanTier.STANDARD,
      resources: 8,
      limit: 10,
    }),
    build(PlanFixture.EDIT_ACTIVE, {
      ...team,
      mode: FormMode.EDIT,
      status: RecordStatus.ACTIVE,
      step: PlanFormStep.LIMITS,
    }),
    build(PlanFixture.COPY_ACTIVE, {
      ...team,
      mode: FormMode.COPY,
      status: RecordStatus.ACTIVE,
      step: PlanFormStep.REVIEW,
    }),
    build(PlanFixture.OVER_LIMIT, {
      ...team,
      mode: FormMode.EDIT,
      status: RecordStatus.ACTIVE,
      step: PlanFormStep.REVIEW,
      plan: PlanTier.STANDARD,
      limit: 25,
    }),
    build(PlanFixture.ARCHIVED, {
      ...team,
      mode: FormMode.EDIT,
      status: RecordStatus.ARCHIVED,
      step: PlanFormStep.LIMITS,
    }),
  ];
}

function toIssue(violation: FormViolation<PlanFormStep>, texts: PlanFormTexts): ExperimentIssue {
  const { code, field, severity } = violation;
  const issue = { code, severity, message: getIssueMessage(code, texts) };
  return field === undefined ? issue : { ...issue, controlId: field };
}

function checkPlanIssueCode(code: string): code is PlanIssueCode {
  return Object.values<string>(PlanIssueCode).includes(code);
}

function getIssueMessage(code: string, texts: PlanFormTexts): string {
  return checkPlanIssueCode(code) ? texts.issues[code] : code;
}

/**
 * Эксперимент Dynamic Form Engine: многошаговая конфигурация плана со сценариями
 * create / edit / copy, зависимым потолком лимита и межполевыми инвариантами.
 * Все данные синтетические, тексты приходят локализованными.
 */
export function createPlanFormExperiment(
  texts: PlanFormTexts,
): ExperimentDefinition<PlanFormInput, PlanFormOutput> {
  const schema = createPlanFormSchema(texts.copySuffix);
  return {
    id: 'dynamic-form',
    controls: [
      buildSelect('mode', texts, Object.values(FormMode), texts.modes),
      buildSelect('status', texts, Object.values(RecordStatus), texts.statuses),
      buildSelect('step', texts, PLAN_FORM_STEPS, texts.steps),
      { kind: ControlKind.TEXT, id: 'name', ...texts.fields.name, maxLength: PLAN_NAME_MAX_LENGTH },
      buildSelect('plan', texts, Object.values(PlanTier), texts.plans),
      {
        kind: ControlKind.NUMBER,
        id: 'resources',
        ...texts.fields.resources,
        min: PLAN_NUMBER_MIN,
        max: PLAN_NUMBER_MAX,
      },
      {
        kind: ControlKind.NUMBER,
        id: 'limit',
        ...texts.fields.limit,
        min: PLAN_NUMBER_MIN,
        max: PLAN_NUMBER_MAX,
      },
    ],
    fixtures: buildFixtures(texts),
    evaluate(input) {
      const { mode, status, step, ...values } = input;
      const state: FormState<PlanValues, PlanFormStep> = { mode, status, step, values };
      const { violations, ...evaluation } = evaluateForm(schema, state);
      return {
        output: {
          ...evaluation,
          requestedStep: step,
          record: buildRecord(schema, state, PLAN_SOURCE_ID),
          limitCap: PLAN_LIMIT_CAPS[values.plan],
          usage: getPlanUsage(values),
        },
        issues: violations.map((violation) => toIssue(violation, texts)),
      };
    },
  };
}
