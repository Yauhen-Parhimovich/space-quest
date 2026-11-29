import { ControlKind, IssueSeverity } from '@modules/lab';
import type {
  ExperimentDefinition,
  ExperimentFixture,
  ExperimentIssue,
  SelectControl,
} from '@modules/lab';

import { adaptPayload, buildLayers, setLimit, toRequest } from '../core';
import {
  ADAPTER_CATEGORIES,
  ADAPTER_PAYLOADS,
  ADAPTER_QUANTITY_MAX,
  ADAPTER_QUANTITY_MIN,
  AdapterFixture,
  AdapterIssueCode,
  AdapterStage,
  ApiContract,
  PAYLOAD_CONTRACTS,
  PayloadVariant,
} from '../model';
import type {
  AdapterResult,
  AllocationRow,
  ApiAdapterInput,
  ApiAdapterOutput,
  ApiAdapterTexts,
} from '../model';

type AdapterSelectKey = 'variant' | 'target' | 'category';

function buildSelect(
  id: AdapterSelectKey,
  texts: ApiAdapterTexts,
  options: ReadonlyArray<{ value: string; label: string }>,
): SelectControl<ApiAdapterInput> {
  return { kind: ControlKind.SELECT, id, ...texts.fields[id], options };
}

function toOptions<TValue extends string>(
  values: readonly TValue[],
  labels: Readonly<Record<TValue, string>>,
): Array<{ value: TValue; label: string }> {
  return values.map((value) => ({ value, label: labels[value] }));
}

function buildFixtures(
  texts: ApiAdapterTexts,
): ExperimentDefinition<ApiAdapterInput, ApiAdapterOutput>['fixtures'] {
  const base: ApiAdapterInput = {
    variant: PayloadVariant.V1,
    target: ApiContract.V1,
    editing: false,
    category: 'A',
    quantity: 5,
  };
  function build(
    id: AdapterFixture,
    input: Partial<ApiAdapterInput>,
  ): ExperimentFixture<ApiAdapterInput> {
    return { id, ...texts.fixtures[id], input: { ...base, ...input } };
  }
  return [
    build(AdapterFixture.V1, {}),
    build(AdapterFixture.V2, { variant: PayloadVariant.V2, target: ApiContract.V2 }),
    build(AdapterFixture.DAMAGED, { variant: PayloadVariant.DAMAGED }),
    build(AdapterFixture.SEMANTIC_DRIFT, { variant: PayloadVariant.V2_DAILY }),
    build(AdapterFixture.EDIT, {
      variant: PayloadVariant.V2,
      target: ApiContract.V1,
      editing: true,
      category: 'C',
      quantity: 7,
    }),
  ];
}

function buildIssues(
  input: ApiAdapterInput,
  result: AdapterResult,
  texts: ApiAdapterTexts,
): ExperimentIssue[] {
  if (result.ok) {
    return [];
  }
  const { stage, problems } = result.failure;
  const code =
    stage === AdapterStage.PARSE
      ? AdapterIssueCode.PAYLOAD_INVALID
      : AdapterIssueCode.SEMANTICS_UNSUPPORTED;
  const issues: ExperimentIssue[] = problems.map((problem) => ({
    code,
    severity: IssueSeverity.ERROR,
    message: `${texts.issues[code]} (${problem.path})`,
    controlId: 'variant',
  }));
  if (input.editing) {
    issues.push({
      code: AdapterIssueCode.EDIT_UNAVAILABLE,
      severity: IssueSeverity.WARNING,
      message: texts.issues[AdapterIssueCode.EDIT_UNAVAILABLE],
      controlId: 'editing',
    });
  }
  return issues;
}

/**
 * Эксперимент API Adapter Studio: payload двух версий контракта → разбор → адаптер →
 * одинаковая доменная модель и таблица; повреждённые данные и изменённая семантика дают
 * ошибку, а не отрисовку произвольного DTO. Правка строки генерирует запрос выбранного
 * контракта. Все данные синтетические, тексты приходят локализованными.
 */
export function createApiAdapterExperiment(
  texts: ApiAdapterTexts,
): ExperimentDefinition<ApiAdapterInput, ApiAdapterOutput> {
  const categories = ADAPTER_CATEGORIES.map((category) => ({ value: category, label: category }));
  return {
    id: 'api-adapter',
    controls: [
      buildSelect('variant', texts, toOptions(Object.values(PayloadVariant), texts.variants)),
      buildSelect('target', texts, toOptions(Object.values(ApiContract), texts.contracts)),
      { kind: ControlKind.TOGGLE, id: 'editing', ...texts.fields.editing },
      buildSelect('category', texts, categories),
      {
        kind: ControlKind.NUMBER,
        id: 'quantity',
        ...texts.fields.quantity,
        min: ADAPTER_QUANTITY_MIN,
        max: ADAPTER_QUANTITY_MAX,
      },
    ],
    fixtures: buildFixtures(texts),
    evaluate(input) {
      const source = PAYLOAD_CONTRACTS[input.variant];
      const payload = ADAPTER_PAYLOADS[input.variant];
      const result = adaptPayload(source, payload);
      let rows: AllocationRow[] = [];
      let request: ApiAdapterOutput['request'] = null;
      if (result.ok) {
        const allocation = input.editing
          ? setLimit(result.allocation, input.category, input.quantity)
          : result.allocation;
        rows = allocation.limits.map((limit) => ({
          ...limit,
          edited: input.editing && limit.category === input.category,
        }));
        request = toRequest(input.target, allocation);
      }
      return {
        output: {
          variant: input.variant,
          payload,
          result,
          rows,
          request,
          layers: buildLayers(source, input.target, result),
        },
        issues: buildIssues(input, result, texts),
      };
    },
  };
}
