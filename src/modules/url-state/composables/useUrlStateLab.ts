import { shallowReadonly, shallowRef } from 'vue';

import { useExperiment } from '@modules/lab';

import {
  applyListChange,
  checkListKey,
  createHistory,
  getCurrentEntry,
  getHistoryMode,
  goBack,
  goForward,
  parseQuery,
  pushEntry,
  replaceEntry,
  serializeState,
} from '../core';
import { createUrlStateExperiment } from '../experiment';
import { HistoryMode, LIST_KEYS } from '../model';
import type { HistoryState, ListState, QueryProblem, UrlStateTexts } from '../model';
import type { UrlStateLab } from './useUrlStateLab.types.ts';

/**
 * Песочница URL State: контролы меняют состояние, состояние пишется в историю (`q` — заменой
 * записи, остальное — новой записью), смена выборки сбрасывает страницу. Назад/вперёд и вставка
 * ссылки разбирают query обратно в состояние — без новой записи для «назад/вперёд».
 */
export function useUrlStateLab(texts: UrlStateTexts): UrlStateLab {
  const experiment = useExperiment(createUrlStateExperiment(texts));
  const history = shallowRef<HistoryState>(
    createHistory(serializeState(experiment.snapshot.value.input)),
  );
  const problems = shallowRef<readonly QueryProblem[]>([]);

  function getState(): ListState {
    return experiment.snapshot.value.input;
  }

  /** Переносит состояние в контролы сессии — только изменившиеся ключи. */
  function applyState(next: ListState): void {
    const current = getState();
    for (const key of LIST_KEYS) {
      if (next[key] !== current[key]) {
        experiment.setControl(key, next[key]);
      }
    }
  }

  function recordState(mode: HistoryMode): void {
    const url = serializeState(getState());
    history.value =
      mode === HistoryMode.PUSH ? pushEntry(history.value, url) : replaceEntry(history.value, url);
  }

  function handleControlChange(id: string, value: unknown): void {
    const previous = getState();
    if (!checkListKey(id) || !experiment.setControl(id, value)) {
      return;
    }
    applyState(applyListChange(previous, getState()));
    recordState(getHistoryMode(id));
    problems.value = [];
  }

  function handleFixtureSelect(id: string): void {
    if (experiment.loadFixture(id)) {
      recordState(HistoryMode.PUSH);
      problems.value = [];
    }
  }

  function handleReset(): void {
    experiment.reset();
    recordState(HistoryMode.PUSH);
    problems.value = [];
  }

  function navigate(next: HistoryState): void {
    history.value = next;
    const parsed = parseQuery(getCurrentEntry(next));
    applyState(parsed.state);
    problems.value = parsed.problems;
  }

  function handleOpenLink(link: string): void {
    const parsed = parseQuery(link.slice(link.indexOf('?') + 1));
    applyState(parsed.state);
    recordState(HistoryMode.PUSH);
    problems.value = parsed.problems;
  }

  return {
    experiment,
    history: shallowReadonly(history),
    problems: shallowReadonly(problems),
    handleControlChange,
    handleFixtureSelect,
    handleReset,
    handleBack: () => {
      navigate(goBack(history.value));
    },
    handleForward: () => {
      navigate(goForward(history.value));
    },
    handleOpenLink,
  };
}
