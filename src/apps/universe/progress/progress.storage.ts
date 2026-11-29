import { PROGRESS_STORAGE_KEY } from './progress.constants.ts';
import { createEmptyProgress, parseStoredProgress } from './progress.utils.ts';
import type { ProgressState, ProgressStorage } from './progress.types.ts';

/**
 * Работа с хранилищем браузера. Любая операция может бросить (приватный режим, запрет cookies,
 * переполнение квоты) — прогресс тогда живёт только в памяти, игра не ломается.
 */

export function getBrowserStorage(): ProgressStorage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function loadProgress(storage: ProgressStorage | undefined): ProgressState {
  try {
    return parseStoredProgress(storage?.getItem(PROGRESS_STORAGE_KEY) ?? null);
  } catch {
    return createEmptyProgress();
  }
}

/** Возвращает `false`, если сохранить не удалось. */
export function saveProgress(storage: ProgressStorage | undefined, state: ProgressState): boolean {
  if (storage === undefined) {
    return false;
  }
  try {
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearProgress(storage: ProgressStorage | undefined): boolean {
  if (storage === undefined) {
    return false;
  }
  try {
    storage.removeItem(PROGRESS_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
