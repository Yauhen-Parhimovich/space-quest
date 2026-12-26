import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

import { createSafeStorage } from '@shared/storage';

import { PROGRESS_STORAGE_KEY } from './progress.constants.ts';
import {
  addProgressEvent,
  checkEventRecorded,
  createEmptyProgress,
  parseStoredProgress,
  setShipPaint,
} from './progress.utils.ts';
import type { ProgressEventType } from './progress.enums.ts';
import type { ProgressState } from './progress.types.ts';

/**
 * Локальный прогресс исследователя: уникальные осмысленные события, выбранная окраска корабля,
 * версия схемы, полный сброс.
 * Хранилище читается один раз при создании store, пишется после каждого нового события.
 */
export const useProgressStore = defineStore('space-progress', () => {
  const storage = createSafeStorage(PROGRESS_STORAGE_KEY, (raw) => parseStoredProgress(raw));

  const state = ref<ProgressState>(storage.load());

  const events = computed(() => state.value.events);

  /** Сохранённый выбор окраски; `undefined` — не выбиралась. */
  const shipPaint = computed(() => state.value.shipPaint);

  function checkRecorded(type: ProgressEventType, id: string): boolean {
    return checkEventRecorded(state.value, type, id);
  }

  function countEvents(type: ProgressEventType): number {
    return state.value.events.filter((event) => event.type === type).length;
  }

  /** Засчитывает событие; `false` — такое уже было, состояние не меняется. */
  function recordEvent(type: ProgressEventType, id: string): boolean {
    const next = addProgressEvent(state.value, { type, id, at: new Date().toISOString() });
    if (next === state.value) {
      return false;
    }
    state.value = next;
    storage.save(next);
    return true;
  }

  function selectShipPaint(paint: string): void {
    const next = setShipPaint(state.value, paint);
    if (next === state.value) {
      return;
    }
    state.value = next;
    storage.save(next);
  }

  /** Полный сброс игровых данных: память и хранилище. */
  function resetProgress(): void {
    state.value = createEmptyProgress();
    storage.clear();
  }

  return {
    events,
    shipPaint,
    checkRecorded,
    countEvents,
    recordEvent,
    selectShipPaint,
    resetProgress,
  };
});
