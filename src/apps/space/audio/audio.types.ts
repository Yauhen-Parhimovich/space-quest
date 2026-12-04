import type * as v from 'valibot';

import type { SoundChannel, SoundCue } from './audio.enums.ts';
import type { SoundSettingsSchema } from './audio.schema.ts';

export type SoundSettings = v.InferOutput<typeof SoundSettingsSchema>;

export type SoundVolumes = Record<SoundChannel, number>;

/** Счётчики, по росту которых звучат вехи: открытые достижения и фрагменты ECHO. */
export type UnlockCounts = { achievements: number; fragments: number };

/** Подмножество `Storage`, которое нужно настройкам; в тестах подменяется. */
export type SoundStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** Один тон сигнала: частота (с необязательным глиссандо), длительность и задержка в секундах. */
export type ToneRecipe = {
  frequency: number;
  /** Частота в конце тона; без неё тон ровный. */
  glideTo?: number;
  duration: number;
  delay: number;
  wave: OscillatorType;
  /** Доля громкости FX, 0…1. */
  gain: number;
};

/**
 * Звуковой банк (GDD §8): событие → звук. Процедурный синтез — одна реализация; сэмплы — другая,
 * интерфейс тот же.
 */
export type SoundBank = {
  /** Включает вывод и эмбиент; вызывается только из действия пользователя. */
  start(): Promise<void>;
  /** Глушит вывод, не уничтожая банк. */
  stop(): Promise<void>;
  play(cue: SoundCue): void;
  setVolumes(volumes: SoundVolumes): void;
};
