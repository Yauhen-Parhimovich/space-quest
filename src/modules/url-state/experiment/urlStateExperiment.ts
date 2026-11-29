import { ControlKind, IssueSeverity } from '@modules/lab';
import type { ExperimentDefinition, ExperimentFixture, ExperimentIssue } from '@modules/lab';

import { checkSameState, parseQuery, queryTasks, serializeState } from '../core';
import {
  DEFAULT_LIST_STATE,
  PAGE_MAX,
  QUERY_MAX_LENGTH,
  SortDir,
  SortKey,
  TASKS,
  TaskStatus,
  UrlFixture,
} from '../model';
import type { ListState, UrlStateOutput, UrlStateTexts } from '../model';

function toOptions<TValue extends string>(
  values: Readonly<Record<string, TValue>>,
  labels: Readonly<Record<TValue, string>>,
): Array<{ value: TValue; label: string }> {
  return Object.values(values).map((value) => ({ value, label: labels[value] }));
}

function buildFixtures(
  texts: UrlStateTexts,
): ExperimentDefinition<ListState, UrlStateOutput>['fixtures'] {
  function build(id: UrlFixture, input: Partial<ListState>): ExperimentFixture<ListState> {
    return { id, ...texts.fixtures[id], input: { ...DEFAULT_LIST_STATE, ...input } };
  }
  return [
    build(UrlFixture.DEFAULT, {}),
    build(UrlFixture.DEEP_LINK, {
      status: TaskStatus.OPEN,
      sort: SortKey.PRIORITY,
      dir: SortDir.ASC,
      page: 2,
    }),
    build(UrlFixture.OUT_OF_RANGE, { status: TaskStatus.DONE, page: 9 }),
  ];
}

/**
 * Эксперимент URL State Explorer: состояние списка — источник query-строки. Модель проверяет,
 * что ссылка разбирается обратно в то же состояние, и ограничивает страницу диапазоном.
 * Навигацию (история, вставка ссылки, сброс страницы) ведёт `useUrlStateLab`. Тексты приходят
 * локализованными.
 */
export function createUrlStateExperiment(
  texts: UrlStateTexts,
): ExperimentDefinition<ListState, UrlStateOutput> {
  return {
    id: 'url-state',
    controls: [
      { kind: ControlKind.TEXT, id: 'q', ...texts.fields.q, maxLength: QUERY_MAX_LENGTH },
      {
        kind: ControlKind.SELECT,
        id: 'status',
        ...texts.fields.status,
        options: toOptions(TaskStatus, texts.statuses),
      },
      {
        kind: ControlKind.SELECT,
        id: 'sort',
        ...texts.fields.sort,
        options: toOptions(SortKey, texts.sorts),
      },
      {
        kind: ControlKind.SELECT,
        id: 'dir',
        ...texts.fields.dir,
        options: toOptions(SortDir, texts.dirs),
      },
      { kind: ControlKind.NUMBER, id: 'page', ...texts.fields.page, min: 1, max: PAGE_MAX },
      { kind: ControlKind.TOGGLE, id: 'archived', ...texts.fields.archived },
    ],
    fixtures: buildFixtures(texts),
    evaluate(input) {
      const url = serializeState(input);
      const roundTrip = checkSameState(parseQuery(url).state, input);
      const page = queryTasks(TASKS, input);
      const issues: ExperimentIssue[] = [];
      if (page.page !== input.page) {
        issues.push({
          code: 'page-clamped',
          severity: IssueSeverity.WARNING,
          message: `${texts.issues.pageClamped} (${input.page} → ${page.page})`,
          controlId: 'page',
        });
      }
      if (!roundTrip) {
        issues.push({
          code: 'round-trip',
          severity: IssueSeverity.ERROR,
          message: texts.issues.roundTrip,
        });
      }
      return { output: { ...page, state: input, url, roundTrip }, issues };
    },
  };
}
