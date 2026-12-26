import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';

import { RenderPreference } from '@modules/renderer';

import { RENDER_PREFERENCE_STORAGE_KEY } from './scene.constants.ts';
import { useRenderPreferenceStore } from './useRenderPreferenceStore.ts';

describe('useRenderPreferenceStore', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it('starts on auto and keeps a manual choice across reloads', () => {
    const render = useRenderPreferenceStore();
    expect(render.preference).toBe(RenderPreference.AUTO);

    render.select(RenderPreference.FLAT);

    expect(localStorage.getItem(RENDER_PREFERENCE_STORAGE_KEY)).toBe('2d');
    setActivePinia(createPinia());
    expect(useRenderPreferenceStore().preference).toBe(RenderPreference.FLAT);
  });
});
