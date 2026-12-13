import { MID_DEPTH, NEAR_DEPTH, REST_DEPTH } from '../model';
import type { LayerMask, MaskPixel, PlaneLookup } from '../model';

/** Порог маски плана: точка принадлежит плану, если маска больше половины. */
const planeThreshold = 127;

/** Глубина плана по пикселю маски: ближний и средний — свои константы, дальний — из канала R. */
export function getPlaneDepth(pixel: MaskPixel): number {
  if (pixel.g > planeThreshold) {
    return NEAR_DEPTH;
  }
  if (pixel.b > planeThreshold) {
    return MID_DEPTH;
  }
  return pixel.r / 255;
}

/** Пиксель маски в точке кадра (доли `u`, `v`); вне кадра — ближайший край. */
export function getMaskPixel(mask: LayerMask, u: number, v: number): MaskPixel {
  const x = Math.min(mask.width - 1, Math.max(0, Math.floor(u * mask.width)));
  const y = Math.min(mask.height - 1, Math.max(0, Math.floor(v * mask.height)));
  const index = (y * mask.width + x) * 4;
  return {
    r: mask.data[index] ?? 0,
    g: mask.data[index + 1] ?? 0,
    b: mask.data[index + 2] ?? 0,
  };
}

/** Поиск плана точки по маске: глубина относительно точки покоя (множитель сдвига метки). */
export function buildPlaneLookup(mask: LayerMask): PlaneLookup {
  return (u, v) => getPlaneDepth(getMaskPixel(mask, u, v)) - REST_DEPTH;
}
