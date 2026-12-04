import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SOUND_STORAGE_KEY } from './audio.constants.ts';
import { SoundChannel, SoundCue } from './audio.enums.ts';
import { useSoundStore } from './useSoundStore.ts';
import type { SoundBank } from './audio.types.ts';

const bank = vi.hoisted(() => ({
  start: vi.fn<SoundBank['start']>(async () => {}),
  stop: vi.fn<SoundBank['stop']>(async () => {}),
  play: vi.fn<SoundBank['play']>(),
  setVolumes: vi.fn<SoundBank['setVolumes']>(),
}));

const createSynthBank = vi.hoisted(() => vi.fn<() => SoundBank>(() => bank));

vi.mock('./audio.synth.ts', () => ({ createSynthBank }));

function getStored(): unknown {
  const raw = localStorage.getItem(SOUND_STORAGE_KEY);
  return raw === null ? null : JSON.parse(raw);
}

describe('useSoundStore', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('starts silent and does not load the bank', () => {
    const sound = useSoundStore();

    sound.play(SoundCue.SCAN);

    expect(sound.enabled).toBe(false);
    expect(createSynthBank).not.toHaveBeenCalled();
  });

  it('loads and starts the bank only when switched on', async () => {
    const sound = useSoundStore();

    await sound.toggle();
    sound.play(SoundCue.SCAN);

    expect(createSynthBank).toHaveBeenCalledOnce();
    expect(bank.start).toHaveBeenCalledOnce();
    expect(bank.play).toHaveBeenCalledWith(SoundCue.SCAN);
    expect(getStored()).toMatchObject({ enabled: true });
  });

  it('stops the bank and goes quiet when switched off', async () => {
    const sound = useSoundStore();

    await sound.toggle();
    await sound.toggle();
    sound.play(SoundCue.SELECT);

    expect(bank.stop).toHaveBeenCalledOnce();
    expect(bank.play).not.toHaveBeenCalled();
    expect(sound.active).toBe(false);
  });

  it('waits for an explicit activation after a reload with sound on', async () => {
    localStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify({ enabled: true, fx: 60, music: 40 }));
    const sound = useSoundStore();

    sound.play(SoundCue.SELECT);
    expect(bank.play).not.toHaveBeenCalled();

    await sound.activate();
    sound.play(SoundCue.SELECT);
    expect(bank.play).toHaveBeenCalledWith(SoundCue.SELECT);
  });

  it('keeps volumes per channel and passes them to the bank', async () => {
    const sound = useSoundStore();
    await sound.toggle();

    sound.setVolume(SoundChannel.MUSIC, 12.6);

    expect(sound.music).toBe(13);
    expect(bank.setVolumes).toHaveBeenLastCalledWith({ fx: 0.6, music: 0.13 });
    expect(getStored()).toMatchObject({ fx: 60, music: 13 });
  });
});
