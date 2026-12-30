import { defineStore } from 'pinia';
import { shallowRef } from 'vue';

import { createSafeStorage } from '@shared/storage';

import { CINEMATIC_PREFERENCE_STORAGE_KEY } from './scene.constants.ts';
import { parseCinematicPreference } from './scene.utils.ts';

/**
 * Настройка «Киношные перелёты: вкл/выкл» (10.S9c, макет 10.D9) — рядом с режимом графики в
 * журнале. Выключена — карта открывает станцию сразу, без ролика. Хранится под своим ключом.
 */
export const useCinematicPreferenceStore = defineStore('space-cinematic-preference', () => {
  const storage = createSafeStorage(CINEMATIC_PREFERENCE_STORAGE_KEY, parseCinematicPreference);

  const enabled = shallowRef(storage.load());

  function select(next: boolean): void {
    enabled.value = next;
    storage.save(next);
  }

  return { enabled, select };
});
