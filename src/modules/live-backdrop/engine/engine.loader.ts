import type { LiveEngine } from './engine.types.ts';

/**
 * Шейдеры и WebGL — отдельным чанком (не в главном бандле): грузятся, только когда экрану нужен
 * холст живого фона.
 */
export function loadLiveEngine(): Promise<LiveEngine> {
  return import('./live.engine.ts');
}
