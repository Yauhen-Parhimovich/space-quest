import { SoundCue } from './audio.enums.ts';
import type { SoundSettings, ToneRecipe } from './audio.types.ts';

/** Ключ в `localStorage`; отдельно от прогресса, сброс прогресса его не трогает (GDD §9). */
export const SOUND_STORAGE_KEY = 'dev-quest:space:sound';

export const MAX_VOLUME = 100;

/** Звук выключен по умолчанию (IA §7). */
export const DEFAULT_SOUND_SETTINGS: SoundSettings = { enabled: false, fx: 60, music: 40 };

/** Плавность смены громкости и включения, с — без щелчков. */
export const VOLUME_RAMP_S = 0.15;

/** Эмбиент-дрон: два слегка расстроенных тона под фильтром, который медленно «дышит». */
export const AMBIENT_TONES: readonly number[] = [55, 82.7];
export const AMBIENT_GAIN = 0.18;
export const AMBIENT_FILTER_HZ = 420;
export const AMBIENT_LFO_HZ = 0.07;
export const AMBIENT_LFO_DEPTH_HZ = 180;

/** Рецепты сигналов: короткие, тихие, без резких атак. */
export const CUE_RECIPES: Readonly<Record<SoundCue, readonly ToneRecipe[]>> = {
  [SoundCue.SELECT]: [{ frequency: 660, duration: 0.09, delay: 0, wave: 'sine', gain: 0.35 }],
  [SoundCue.FLIGHT_START]: [
    { frequency: 220, glideTo: 440, duration: 0.4, delay: 0, wave: 'triangle', gain: 0.3 },
  ],
  [SoundCue.FLIGHT_END]: [
    { frequency: 440, glideTo: 262, duration: 0.45, delay: 0, wave: 'triangle', gain: 0.3 },
  ],
  [SoundCue.THRUST]: [
    { frequency: 55, glideTo: 110, duration: 1.2, delay: 0, wave: 'sawtooth', gain: 0.12 },
    { frequency: 82, glideTo: 165, duration: 1.2, delay: 0.05, wave: 'triangle', gain: 0.18 },
  ],
  [SoundCue.BRAKE]: [
    { frequency: 165, glideTo: 55, duration: 0.8, delay: 0, wave: 'triangle', gain: 0.2 },
  ],
  [SoundCue.SCAN]: [
    { frequency: 880, duration: 0.06, delay: 0, wave: 'sine', gain: 0.25 },
    { frequency: 1320, duration: 0.06, delay: 0.09, wave: 'sine', gain: 0.22 },
    { frequency: 1760, duration: 0.12, delay: 0.18, wave: 'sine', gain: 0.18 },
  ],
  [SoundCue.MILESTONE]: [
    { frequency: 523, duration: 0.16, delay: 0, wave: 'triangle', gain: 0.3 },
    { frequency: 659, duration: 0.16, delay: 0.12, wave: 'triangle', gain: 0.3 },
    { frequency: 784, duration: 0.4, delay: 0.24, wave: 'triangle', gain: 0.3 },
  ],
  [SoundCue.ECHO_FRAGMENT]: [
    { frequency: 392, glideTo: 370, duration: 1.1, delay: 0, wave: 'sine', gain: 0.3 },
    { frequency: 587, glideTo: 554, duration: 1.1, delay: 0.25, wave: 'sine', gain: 0.22 },
  ],
};

/** Атака и затухание тона, с. */
export const TONE_ATTACK_S = 0.012;
export const TONE_SILENCE = 0.0001;
