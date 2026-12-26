import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';

import { RenderMode, RenderPreference } from '@modules/renderer';

import { useRenderPreferenceStore } from './useRenderPreferenceStore.ts';
import { useRenderSettings } from './useRenderSettings.ts';

describe('useRenderSettings', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it('follows the mode picked in the hud without reopening the screen', () => {
    const settings = useRenderSettings();
    useRenderPreferenceStore().select(RenderPreference.LITE);
    expect(settings.value.mode).toBe(RenderMode.LITE);

    useRenderPreferenceStore().select(RenderPreference.FLAT);

    expect(settings.value.mode).toBe(RenderMode.FLAT);
  });
});
