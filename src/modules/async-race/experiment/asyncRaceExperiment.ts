import { ControlKind, IssueSeverity } from '@modules/lab';
import type { ExperimentDefinition, ExperimentFixture, ExperimentIssue } from '@modules/lab';

import { buildRequests, searchCatalog, simulateRace } from '../core';
import { RACE_DELAY, RACE_INTERVAL, RaceEventKind, RaceFixture, RaceStrategy } from '../model';
import type { AsyncRaceInput, AsyncRaceOutput, AsyncRaceTexts, RaceOutcome } from '../model';

function buildFixtures(
  texts: AsyncRaceTexts,
): ExperimentDefinition<AsyncRaceInput, AsyncRaceOutput>['fixtures'] {
  // Гонка: первый ответ медленнее второго и приходит после него.
  const race: AsyncRaceInput = {
    strategy: RaceStrategy.BASELINE,
    firstDelay: 1200,
    secondDelay: 400,
    interval: 300,
  };
  function build(
    id: RaceFixture,
    input: Partial<AsyncRaceInput>,
  ): ExperimentFixture<AsyncRaceInput> {
    return { id, ...texts.fixtures[id], input: { ...race, ...input } };
  }
  return [
    build(RaceFixture.IN_ORDER, { firstDelay: 400, secondDelay: 400 }),
    build(RaceFixture.STALE, {}),
    build(RaceFixture.LATEST_WINS, { strategy: RaceStrategy.LATEST_WINS }),
    build(RaceFixture.ABORT, { strategy: RaceStrategy.ABORT }),
  ];
}

/** Устаревший ответ на экране — ошибка; скачанный и выброшенный ответ — предупреждение. */
function buildIssues(outcome: RaceOutcome, texts: AsyncRaceTexts): ExperimentIssue[] {
  const stale: ExperimentIssue[] = outcome.stale
    ? [
        {
          code: 'stale',
          severity: IssueSeverity.ERROR,
          message: `${texts.issues.stale} (${outcome.shownQuery ?? ''})`,
          controlId: 'strategy',
        },
      ]
    : [];
  const discarded = outcome.events
    .filter(({ kind }) => kind === RaceEventKind.IGNORED)
    .map(({ query }) => ({
      code: 'discarded',
      severity: IssueSeverity.WARNING,
      message: `${texts.issues.discarded} (${query})`,
      controlId: 'strategy',
    }));
  return [...stale, ...discarded];
}

/**
 * Эксперимент Async Race: поиск по мере ввода отправляет два запроса, ответы приходят
 * с искусственными задержками. Базовый вариант показывает устаревший ответ, если старый запрос
 * медленнее нового; latest-wins его отбрасывает, AbortController отменяет запрос заранее.
 * Время синтетическое, тексты приходят локализованными.
 */
export function createAsyncRaceExperiment(
  texts: AsyncRaceTexts,
): ExperimentDefinition<AsyncRaceInput, AsyncRaceOutput> {
  return {
    id: 'async-race',
    controls: [
      {
        kind: ControlKind.SELECT,
        id: 'strategy',
        ...texts.fields.strategy,
        options: Object.values(RaceStrategy).map((value) => ({
          value,
          label: texts.strategies[value],
        })),
      },
      {
        kind: ControlKind.NUMBER,
        id: 'firstDelay',
        ...texts.fields.firstDelay,
        min: RACE_DELAY.MIN,
        max: RACE_DELAY.MAX,
        step: RACE_DELAY.STEP,
      },
      {
        kind: ControlKind.NUMBER,
        id: 'secondDelay',
        ...texts.fields.secondDelay,
        min: RACE_DELAY.MIN,
        max: RACE_DELAY.MAX,
        step: RACE_DELAY.STEP,
      },
      {
        kind: ControlKind.NUMBER,
        id: 'interval',
        ...texts.fields.interval,
        min: RACE_INTERVAL.MIN,
        max: RACE_INTERVAL.MAX,
        step: RACE_INTERVAL.STEP,
      },
    ],
    fixtures: buildFixtures(texts),
    evaluate(input) {
      const outcome = simulateRace(buildRequests(input), input.strategy);
      return {
        output: {
          ...outcome,
          strategy: input.strategy,
          results: searchCatalog(outcome.shownQuery),
        },
        issues: buildIssues(outcome, texts),
      };
    },
  };
}
