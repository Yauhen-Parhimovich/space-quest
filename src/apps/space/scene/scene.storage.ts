import type { RenderPreference } from '@modules/renderer';

import { RENDER_PREFERENCE_STORAGE_KEY } from './scene.constants.ts';
import { parseRenderPreference } from './scene.utils.ts';
import type { RenderStorage } from './scene.types.ts';

/**
 * Хранилище браузера для выбора режима графики. Любая операция может бросить (приватный режим,
 * квота) — тогда выбор живёт только в памяти вкладки.
 */

export function getRenderStorage(): RenderStorage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

export function loadRenderPreference(storage: RenderStorage | undefined): RenderPreference {
  try {
    return parseRenderPreference(storage?.getItem(RENDER_PREFERENCE_STORAGE_KEY) ?? null);
  } catch {
    return parseRenderPreference(null);
  }
}

export function saveRenderPreference(
  storage: RenderStorage | undefined,
  preference: RenderPreference,
): void {
  try {
    storage?.setItem(RENDER_PREFERENCE_STORAGE_KEY, preference);
  } catch {
    // Не сохранилось — выбор останется до перезагрузки.
  }
}
