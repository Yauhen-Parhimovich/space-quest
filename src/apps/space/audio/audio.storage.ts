import { SOUND_STORAGE_KEY } from './audio.constants.ts';
import { parseSoundSettings } from './audio.utils.ts';
import type { SoundSettings, SoundStorage } from './audio.types.ts';

/**
 * Хранилище браузера для настроек звука. Любая операция может бросить (приватный режим, квота) —
 * тогда настройки живут только в памяти.
 */

export function getSoundStorage(): SoundStorage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function loadSoundSettings(storage: SoundStorage | undefined): SoundSettings {
  try {
    return parseSoundSettings(storage?.getItem(SOUND_STORAGE_KEY) ?? null);
  } catch {
    return parseSoundSettings(null);
  }
}

export function saveSoundSettings(
  storage: SoundStorage | undefined,
  settings: SoundSettings,
): void {
  try {
    storage?.setItem(SOUND_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Не сохранилось — настройки останутся до перезагрузки.
  }
}
