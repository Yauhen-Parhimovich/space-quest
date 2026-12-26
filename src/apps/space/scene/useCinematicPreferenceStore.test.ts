import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';

import { CINEMATIC_PREFERENCE_STORAGE_KEY } from './scene.constants.ts';
import { useCinematicPreferenceStore } from './useCinematicPreferenceStore.ts';

describe('useCinematicPreferenceStore', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it('starts on and keeps the choice across reloads', () => {
    const preference = useCinematicPreferenceStore();
    expect(preference.enabled).toBe(true);

    preference.select(false);

    expect(localStorage.getItem(CINEMATIC_PREFERENCE_STORAGE_KEY)).toBe('false');
    setActivePinia(createPinia());
    expect(useCinematicPreferenceStore().enabled).toBe(false);
  });

  it('treats foreign data as on', () => {
    localStorage.setItem(CINEMATIC_PREFERENCE_STORAGE_KEY, 'maybe');
    expect(useCinematicPreferenceStore().enabled).toBe(true);
  });
});
