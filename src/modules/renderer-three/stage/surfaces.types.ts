import type { Texture } from 'three';

/**
 * Что слою нужно сверх узора: радиусы кольца (мир) для узора колец, карта поверхности вместо
 * узора и свечение по краю диска (только поверхность планеты).
 */
export type SurfaceLayer = {
  range?: { inner: number; outer: number };
  map?: Texture | undefined;
  rim?: boolean;
};
