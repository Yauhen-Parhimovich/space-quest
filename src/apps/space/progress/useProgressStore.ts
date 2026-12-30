import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

import { createSafeStorage } from '@shared/storage';

import { PROGRESS_STORAGE_KEY } from './progress.constants.ts';
import {
  addProgressEvent,
  checkEventRecorded,
  createEmptyProgress,
  parseStoredProgress,
  setQuickRoute,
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

  /** Идёт ли посетитель по быстрому маршруту. */
  const quickRoute = computed(() => Boolean(state.value.quickRoute));

  function checkRecorded(type: ProgressEventType, id: string): boolean {
    return checkEventRecorded(state.value, type, id);
  }

  function countEvents(type: ProgressEventType): number {
    return state.value.events.filter((event) => event.type === type).length;
  }

  function saveState(next: ProgressState): boolean {
    if (next === state.value) {
      return false;
    }
    state.value = next;
    storage.save(next);
    return true;
  }

  /** Засчитывает событие; `false` — такое уже было, состояние не меняется. */
  function recordEvent(type: ProgressEventType, id: string): boolean {
    return saveState(addProgressEvent(state.value, { type, id, at: new Date().toISOString() }));
  }

  function selectShipPaint(paint: string): void {
    saveState(setShipPaint(state.value, paint));
  }

  function toggleQuickRoute(active: boolean): void {
    saveState(setQuickRoute(state.value, active));
  }

  /** Полный сброс игровых данных: память и хранилище. */
  function resetProgress(): void {
    state.value = createEmptyProgress();
    storage.clear();
  }

  return {
    events,
    shipPaint,
    quickRoute,
    checkRecorded,
    countEvents,
    recordEvent,
    selectShipPaint,
    toggleQuickRoute,
    resetProgress,
  };
});
