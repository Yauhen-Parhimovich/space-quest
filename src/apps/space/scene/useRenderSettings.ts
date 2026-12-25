import { computed } from 'vue';
import type { ComputedRef } from 'vue';

import { getRenderSettings } from './scene.utils.ts';
import { useRenderPreferenceStore } from './useRenderPreferenceStore.ts';
import type { RenderSettings } from './scene.types.ts';

/**
 * Настройки отрисовки, которые следят за выбором режима в HUD: переключение «Полный» → «2D» на
 * открытом экране применяется сразу, без перехода и без пересоздания экрана.
 */
export function useRenderSettings(): ComputedRef<RenderSettings> {
  const render = useRenderPreferenceStore();
  return computed(() => getRenderSettings(render.preference));
}
