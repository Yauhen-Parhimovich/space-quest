import { defineStore } from 'pinia';
import { shallowRef } from 'vue';

import type { RenderPreference } from '@modules/renderer';

import { getRenderStorage, loadRenderPreference, saveRenderPreference } from './scene.storage.ts';
import { resetRenderFailures } from './scene.utils.ts';

/**
 * Ручной выбор режима графики (IA §4, слабое устройство → manual override): «Авто», 3D, Lite или
 * 2D. Хранится под своим ключом и не сбрасывается с прогрессом; экраны читают его при открытии.
 */
export const useRenderPreferenceStore = defineStore('space-render', () => {
  const storage = getRenderStorage();

  const preference = shallowRef<RenderPreference>(loadRenderPreference(storage));

  /** Явный выбор даёт упавшим в этой вкладке режимам новую попытку. */
  function select(next: RenderPreference): void {
    preference.value = next;
    saveRenderPreference(storage, next);
    resetRenderFailures();
  }

  return { preference, select };
});
