import { ControlKind, IssueSeverity } from '@modules/lab';
import type { ExperimentDefinition, ExperimentFixture, ExperimentIssue } from '@modules/lab';

import {
  checkExpectation,
  checkRoundTrip,
  createNaiveOfferMapper,
  createOfferMapper,
  diffValues,
} from '../core';
import {
  CURRENCIES,
  MAPPER_EXPECTATIONS,
  MAPPER_NORMALIZED,
  MAPPER_PAYLOADS,
  MapperFixture,
  PayloadVariant,
} from '../model';
import type { CheckResult, MapperInput, MapperOutput, MapperTexts } from '../model';

function buildFixtures(
  texts: MapperTexts,
): ExperimentDefinition<MapperInput, MapperOutput>['fixtures'] {
  function build(
    id: MapperFixture,
    variant: PayloadVariant,
    naive: boolean,
  ): ExperimentFixture<MapperInput> {
    return { id, ...texts.fixtures[id], input: { variant, naive } };
  }
  return [
    build(MapperFixture.CANONICAL, PayloadVariant.CANONICAL, false),
    build(MapperFixture.MESSY, PayloadVariant.MESSY, false),
    build(MapperFixture.FLOAT, PayloadVariant.FLOAT_PRICE, true),
    build(MapperFixture.YEN, PayloadVariant.ZERO_DECIMALS, true),
    build(MapperFixture.UNKNOWN_STATUS, PayloadVariant.UNKNOWN_STATUS, false),
  ];
}

function toIssue({ id, diffs }: CheckResult, texts: MapperTexts): ExperimentIssue {
  const paths = diffs.map(({ path }) => path).join(', ');
  return {
    code: id,
    severity: IssueSeverity.ERROR,
    message: `${texts.checks[id]} (${paths})`,
    controlId: 'naive',
  };
}

/**
 * Эксперимент Mapper Round-trip: синтетический ответ API проходит маппер в форму и обратно.
 * Две проверки, как в unit-тестах: ожидание fixture и обратимость DTO → форма → DTO. Наивный
 * маппер показывает, что обратимость без fixtures не ловит ошибку масштаба валюты. Тексты
 * приходят локализованными.
 */
export function createMapperExperiment(
  texts: MapperTexts,
): ExperimentDefinition<MapperInput, MapperOutput> {
  return {
    id: 'mapper-round-trip',
    controls: [
      {
        kind: ControlKind.SELECT,
        id: 'variant',
        ...texts.fields.variant,
        options: Object.values(PayloadVariant).map((value) => ({
          value,
          label: texts.variants[value],
        })),
      },
      { kind: ControlKind.TOGGLE, id: 'naive', ...texts.fields.naive },
    ],
    fixtures: buildFixtures(texts),
    evaluate(input) {
      const mapper = input.naive ? createNaiveOfferMapper() : createOfferMapper(CURRENCIES);
      const payload = MAPPER_PAYLOADS[input.variant];
      const result = mapper.toForm(payload);
      const dtoOut = result.ok ? mapper.toDto(result.value) : null;
      const expectation = checkExpectation(result, MAPPER_EXPECTATIONS[input.variant]);
      const checks =
        dtoOut === null
          ? [expectation]
          : [expectation, checkRoundTrip(payload, dtoOut, MAPPER_NORMALIZED[input.variant])];
      return {
        output: {
          variant: input.variant,
          payload,
          result,
          dtoOut,
          changes: dtoOut === null ? [] : diffValues(payload, dtoOut),
          checks,
        },
        issues: checks.filter(({ passed }) => !passed).map((check) => toIssue(check, texts)),
      };
    },
  };
}
