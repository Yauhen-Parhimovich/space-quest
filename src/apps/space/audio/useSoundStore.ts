import { defineStore } from 'pinia';
import { computed, ref, shallowRef } from 'vue';

import { createSafeStorage } from '@shared/storage';

import { SOUND_STORAGE_KEY } from './audio.constants.ts';
import { getBankVolumes, parseSoundSettings, toVolume } from './audio.utils.ts';
import type { SoundChannel, SoundCue } from './audio.enums.ts';
import type { SoundBank, SoundSettings } from './audio.types.ts';

/**
 * Звук Space (GDD §8): настройки под своим ключом и ленивый звуковой банк. Банк грузится и
 * запускается только из действия пользователя: переключателя или первого жеста после
 * перезагрузки, если звук был включён раньше.
 */
export const useSoundStore = defineStore('space-sound', () => {
  const storage = createSafeStorage(SOUND_STORAGE_KEY, parseSoundSettings);

  const settings = ref<SoundSettings>(storage.load());
  /** Банк запущен и может звучать. */
  const active = shallowRef(false);

  let bank: SoundBank | undefined;
  let loading: Promise<SoundBank> | undefined;

  const enabled = computed(() => settings.value.enabled);
  const fx = computed(() => settings.value.fx);
  const music = computed(() => settings.value.music);

  function update(next: SoundSettings): void {
    settings.value = next;
    storage.save(next);
    bank?.setVolumes(getBankVolumes(next));
  }

  async function createBank(): Promise<SoundBank> {
    const { createSynthBank } = await import('./audio.synth.ts');
    const created = createSynthBank();
    created.setVolumes(getBankVolumes(settings.value));
    bank = created;
    return created;
  }

  /** Модуль синтеза грузится один раз, при первом запуске. */
  async function loadBank(): Promise<SoundBank> {
    loading ??= createBank();
    return loading;
  }

  /** Читается заново после `await`: пока грузился банк, звук могли выключить. */
  function checkEnabled(): boolean {
    return settings.value.enabled;
  }

  /** Запускает включённый звук; вызывать только из обработчика действия пользователя. */
  async function activate(): Promise<void> {
    if (!settings.value.enabled || active.value) {
      return;
    }
    const loaded = await loadBank();
    if (!checkEnabled()) {
      return;
    }
    await loaded.start();
    active.value = checkEnabled();
  }

  async function toggle(): Promise<void> {
    const next = !settings.value.enabled;
    update({ ...settings.value, enabled: next });
    if (next) {
      await activate();
      return;
    }
    active.value = false;
    await bank?.stop();
  }

  function setVolume(channel: SoundChannel, value: number): void {
    update({ ...settings.value, [channel]: toVolume(value) });
  }

  function play(cue: SoundCue): void {
    if (active.value) {
      bank?.play(cue);
    }
  }

  return { enabled, fx, music, active, activate, toggle, setVolume, play };
});
