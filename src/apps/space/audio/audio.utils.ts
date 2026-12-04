import * as v from 'valibot';

import { DEFAULT_SOUND_SETTINGS, MAX_VOLUME } from './audio.constants.ts';
import { SoundCue } from './audio.enums.ts';
import { SoundSettingsSchema } from './audio.schema.ts';
import type { SoundSettings, SoundVolumes, UnlockCounts } from './audio.types.ts';

/** Сохранённые настройки или значения по умолчанию, если их нет или они повреждены. */
export function parseSoundSettings(raw: string | null): SoundSettings {
  if (raw === null) {
    return DEFAULT_SOUND_SETTINGS;
  }
  try {
    const result = v.safeParse(SoundSettingsSchema, JSON.parse(raw));
    return result.success ? result.output : DEFAULT_SOUND_SETTINGS;
  } catch {
    return DEFAULT_SOUND_SETTINGS;
  }
}

/** Громкость из ползунка: целые проценты в пределах 0…100. */
export function toVolume(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(MAX_VOLUME, Math.max(0, Math.round(value)));
}

/** Проценты настроек → доли усиления для банка. */
export function getBankVolumes(settings: SoundSettings): SoundVolumes {
  return { fx: settings.fx / MAX_VOLUME, music: settings.music / MAX_VOLUME };
}

/**
 * Сигнал открытия: фрагмент ECHO важнее обычной вехи (он же может открыть достижение).
 * Уменьшение счётчиков — сброс прогресса, он не звучит.
 */
export function getUnlockCue(previous: UnlockCounts, next: UnlockCounts): SoundCue | undefined {
  if (next.fragments > previous.fragments) {
    return SoundCue.ECHO_FRAGMENT;
  }
  if (next.achievements > previous.achievements) {
    return SoundCue.MILESTONE;
  }
  return undefined;
}
