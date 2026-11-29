import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

import {
  clearProgress,
  getBrowserStorage,
  loadProgress,
  saveProgress,
} from './progress.storage.ts';
import { addProgressEvent, checkEventRecorded, createEmptyProgress } from './progress.utils.ts';
import type { ProgressEventType } from './progress.enums.ts';
import type { ProgressState } from './progress.types.ts';

/**
 * Локальный прогресс исследователя: уникальные осмысленные события, версия схемы, полный сброс.
 * Хранилище читается один раз при создании store, пишется после каждого нового события.
 */
export const useProgressStore = defineStore('universe-progress', () => {
  const storage = getBrowserStorage();

  const state = ref<ProgressState>(loadProgress(storage));

  const events = computed(() => state.value.events);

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
    saveProgress(storage, next);
    return true;
  }

  /** Полный сброс игровых данных: память и хранилище. */
  function resetProgress(): void {
    state.value = createEmptyProgress();
    clearProgress(storage);
  }

  return { events, checkRecorded, countEvents, recordEvent, resetProgress };
});
