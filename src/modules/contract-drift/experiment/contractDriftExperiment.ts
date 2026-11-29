import { ControlKind, IssueSeverity } from '@modules/lab';
import type { ExperimentDefinition, ExperimentFixture, ExperimentIssue } from '@modules/lab';

import { buildRows, checkContract, getDecision } from '../core';
import { ContractMode, DRIFT_PAYLOADS, DriftFixture, DriftVariant } from '../model';
import type {
  ContractDriftInput,
  ContractDriftOutput,
  ContractDriftTexts,
  ContractProblem,
} from '../model';

function toOptions<TValue extends string>(
  values: readonly TValue[],
  labels: Readonly<Record<TValue, string>>,
): Array<{ value: TValue; label: string }> {
  return values.map((value) => ({ value, label: labels[value] }));
}

function buildFixtures(
  texts: ContractDriftTexts,
): ExperimentDefinition<ContractDriftInput, ContractDriftOutput>['fixtures'] {
  const base: ContractDriftInput = {
    variant: DriftVariant.VALID,
    mode: ContractMode.BLOCKING,
    strict: false,
  };
  function build(
    id: DriftFixture,
    input: Partial<ContractDriftInput>,
  ): ExperimentFixture<ContractDriftInput> {
    return { id, ...texts.fixtures[id], input: { ...base, ...input } };
  }
  return [
    build(DriftFixture.VALID, {}),
    build(DriftFixture.BLOCKED, { variant: DriftVariant.WRONG_TYPE }),
    build(DriftFixture.DIAGNOSTIC, {
      variant: DriftVariant.ENUM_DRIFT,
      mode: ContractMode.DIAGNOSTIC,
    }),
    build(DriftFixture.RENAMED, {
      variant: DriftVariant.RENAMED_FIELD,
      mode: ContractMode.DIAGNOSTIC,
    }),
    build(DriftFixture.STRICT, { variant: DriftVariant.EXTRA_FIELD, strict: true }),
  ];
}

/** Фатальное нарушение в блокирующем режиме — ошибка; в диагностическом UI продолжает работать. */
function toIssue(
  problem: ContractProblem,
  mode: ContractMode,
  texts: ContractDriftTexts,
): ExperimentIssue {
  const blocking = problem.fatal && mode === ContractMode.BLOCKING;
  return {
    code: problem.kind,
    severity: blocking ? IssueSeverity.ERROR : IssueSeverity.WARNING,
    message: `${texts.issues[problem.kind]} (${problem.path})`,
    controlId: 'variant',
  };
}

/**
 * Эксперимент Contract Drift: ответ API проверяется схемой, из которой выведен тип. Блокирующий
 * режим не показывает невалидный ответ; диагностический показывает валидные поля, а нарушения
 * собирает в отчёт. Строгий режим делает ключ вне контракта нарушением. Данные синтетические,
 * тексты приходят локализованными.
 */
export function createContractDriftExperiment(
  texts: ContractDriftTexts,
): ExperimentDefinition<ContractDriftInput, ContractDriftOutput> {
  return {
    id: 'contract-drift',
    controls: [
      {
        kind: ControlKind.SELECT,
        id: 'variant',
        ...texts.fields.variant,
        options: toOptions(Object.values(DriftVariant), texts.variants),
      },
      {
        kind: ControlKind.SELECT,
        id: 'mode',
        ...texts.fields.mode,
        options: toOptions(Object.values(ContractMode), texts.modes),
      },
      { kind: ControlKind.TOGGLE, id: 'strict', ...texts.fields.strict },
    ],
    fixtures: buildFixtures(texts),
    evaluate(input) {
      const payload = DRIFT_PAYLOADS[input.variant];
      const report = checkContract(payload, input.strict);
      const decision = getDecision(report, input.mode);
      return {
        output: {
          variant: input.variant,
          payload,
          decision,
          problems: report.problems,
          rows: buildRows(report, decision),
        },
        issues: report.problems.map((problem) => toIssue(problem, input.mode, texts)),
      };
    },
  };
}
