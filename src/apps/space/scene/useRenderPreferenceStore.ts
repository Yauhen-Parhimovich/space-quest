import { defineStore } from 'pinia';
import { shallowRef } from 'vue';

import { createSafeStorage } from '@shared/storage';
import type { RenderPreference } from '@modules/renderer';

import { RENDER_PREFERENCE_STORAGE_KEY } from './scene.constants.ts';
import { parseRenderPreference } from './scene.utils.ts';

/**
 * Ручной выбор режима графики (IA §4, слабое устройство → manual override): «Авто», 3D, Lite или
 * 2D. Хранится под своим ключом и не сбрасывается с прогрессом; экраны следят за ним через
 * `useRenderSettings`.
 */
export const useRenderPreferenceStore = defineStore('space-render', () => {
  // Режим пишется как есть, без JSON: формат ключа сохранён с первых версий.
  const storage = createSafeStorage(RENDER_PREFERENCE_STORAGE_KEY, parseRenderPreference, {
    serialize: (value) => value,
  });

  const preference = shallowRef<RenderPreference>(storage.load());

  /** Явный выбор даёт упавшим в этой вкладке режимам новую попытку. */
  function select(next: RenderPreference): void {
    preference.value = next;
    storage.save(next);
  }

  return { preference, select };
});
