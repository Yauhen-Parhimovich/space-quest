import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';

import { RenderMode, RenderPreference } from '@modules/renderer';

import { RENDER_PREFERENCE_STORAGE_KEY } from './scene.constants.ts';
import { getRenderSettings, recordRenderFailure } from './scene.utils.ts';
import { useRenderPreferenceStore } from './useRenderPreferenceStore.ts';

const desktop = {
  webgl: true,
  softwareRendering: false,
  reducedMotion: false,
  saveData: false,
  deviceMemoryGb: 8,
};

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

  it('gives modes failed in this tab a new try after a manual choice', () => {
    recordRenderFailure(RenderMode.FULL);
    expect(getRenderSettings(RenderPreference.FULL, desktop).mode).toBe(RenderMode.LITE);

    useRenderPreferenceStore().select(RenderPreference.FULL);

    expect(getRenderSettings(RenderPreference.FULL, desktop).mode).toBe(RenderMode.FULL);
  });
});
