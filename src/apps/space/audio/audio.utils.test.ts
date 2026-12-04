import { describe, expect, it } from 'vitest';

import { DEFAULT_SOUND_SETTINGS } from './audio.constants.ts';
import { SoundCue } from './audio.enums.ts';
import { getBankVolumes, getUnlockCue, parseSoundSettings, toVolume } from './audio.utils.ts';

describe('parseSoundSettings', () => {
  it('keeps sound off by default', () => {
    expect(parseSoundSettings(null)).toEqual(DEFAULT_SOUND_SETTINGS);
    expect(DEFAULT_SOUND_SETTINGS.enabled).toBe(false);
  });

  it('reads valid settings', () => {
    const raw = JSON.stringify({ enabled: true, fx: 30, music: 0 });

    expect(parseSoundSettings(raw)).toEqual({ enabled: true, fx: 30, music: 0 });
  });

  it.each(['{', '[]', JSON.stringify({ enabled: true, fx: 140, music: 10 })])(
    'falls back to defaults on damaged data %s',
    (raw) => {
      expect(parseSoundSettings(raw)).toEqual(DEFAULT_SOUND_SETTINGS);
    },
  );
});

describe('toVolume', () => {
  it.each([
    [42.4, 42],
    [-5, 0],
    [180, 100],
    [Number.NaN, 0],
  ])('clamps %s to %s', (value, expected) => {
    expect(toVolume(value)).toBe(expected);
  });
});

describe('getBankVolumes', () => {
  it('turns percents into gains', () => {
    expect(getBankVolumes({ enabled: true, fx: 50, music: 100 })).toEqual({ fx: 0.5, music: 1 });
  });
});

describe('getUnlockCue', () => {
  const base = { achievements: 2, fragments: 1 };

  it('plays a milestone for a new achievement', () => {
    expect(getUnlockCue(base, { ...base, achievements: 3 })).toBe(SoundCue.MILESTONE);
  });

  it('prefers the ECHO fragment when both grow', () => {
    expect(getUnlockCue(base, { achievements: 3, fragments: 2 })).toBe(SoundCue.ECHO_FRAGMENT);
  });

  it('stays silent on reset', () => {
    expect(getUnlockCue(base, { achievements: 0, fragments: 0 })).toBeUndefined();
  });
});
