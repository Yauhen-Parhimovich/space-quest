import type { NebulaField, NebulaLimits } from './nebula.types.ts';

/** Границы и шаг ползунков. */
export const NEBULA_LIMITS: Readonly<Record<NebulaField, NebulaLimits>> = {
  scale: { min: 1, max: 8, step: 0.5 },
  octaves: { min: 1, max: 6, step: 1 },
  hue: { min: 0, max: 360, step: 5 },
  speed: { min: 0, max: 2, step: 0.1 },
};

/** Порядок ползунков в панели параметров. */
export const NEBULA_FIELDS: readonly NebulaField[] = ['scale', 'octaves', 'hue', 'speed'];

/** Сколько раз шейдер считает `fbm` на пиксель: два искажения координат и сама плотность. */
export const FBM_CALLS = 3;

/** Предел плотности пикселей холста: фрагментный шейдер платит за каждый пиксель. */
export const MAX_PIXEL_RATIO = 1.5;

/** Фаза первого кадра; с ней же рисуется неподвижный кадр. */
export const START_PHASE = 12;
