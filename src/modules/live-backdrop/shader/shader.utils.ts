import { LIVE_EFFECTS_SHADER } from './effects.constants.ts';
import { LIVE_SCENES } from './scenes.constants.ts';
import { LIVE_COMMON_SHADER, LIVE_MAIN_SHADER } from './shader.constants.ts';

/**
 * Фрагментный шейдер сцены: общее + детали с разметкой + детали сцены + сборка кадра; нет сцены —
 * `undefined`.
 */
export function buildFragmentShader(backdrop: string): string | undefined {
  const scene = LIVE_SCENES[backdrop];
  return scene === undefined
    ? undefined
    : `${LIVE_COMMON_SHADER}${LIVE_EFFECTS_SHADER}${scene}${LIVE_MAIN_SHADER}`;
}
