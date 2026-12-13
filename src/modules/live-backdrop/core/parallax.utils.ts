import {
  ORIENTATION_RANGE_DEG,
  ORIENTATION_REST_BETA_DEG,
  POINTER_VERTICAL_FACTOR,
} from '../model';
import type { LiveVector } from '../model';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Цель сдвига по указателю: центр окна — 0, края — ±1. */
export function toPointerTarget(x: number, y: number, width: number, height: number): LiveVector {
  if (width <= 0 || height <= 0) {
    return { x: 0, y: 0 };
  }
  return { x: clamp((x / width) * 2 - 1, -1, 1), y: clamp((y / height) * 2 - 1, -1, 1) };
}

/** Цель сдвига по наклону устройства (`gamma` — влево-вправо, `beta` — к себе-от себя). */
export function toOrientationTarget(gamma: number | null, beta: number | null): LiveVector {
  return {
    x: clamp((gamma ?? 0) / ORIENTATION_RANGE_DEG, -1, 1),
    y: clamp(
      ((beta ?? ORIENTATION_REST_BETA_DEG) - ORIENTATION_REST_BETA_DEG) / ORIENTATION_RANGE_DEG,
      -1,
      1,
    ),
  };
}

/** Шаг сглаживания: сдвиг проходит долю `factor` пути к цели. */
export function stepShift(current: LiveVector, target: LiveVector, factor: number): LiveVector {
  return {
    x: current.x + (target.x - current.x) * factor,
    y: current.y + (target.y - current.y) * factor,
  };
}

/** «Дыхание» камеры: медленная фигура Лиссажу, сцена живёт и без мыши (время — в секундах). */
export function getDrift(time: number): LiveVector {
  return {
    x: Math.sin(time * 0.21) * 0.35 + Math.sin(time * 0.53) * 0.08,
    y: Math.sin(time * 0.17) * 0.2,
  };
}

/**
 * Смещение сцены в долях кадра: сдвиг указателя (по вертикали слабее) плюс «дыхание», умноженные
 * на силу. План с глубиной `d` сдвигается на `offset × (d − точка покоя)`.
 */
export function getLiveOffset(shift: LiveVector, drift: LiveVector, strength: number): LiveVector {
  return {
    x: (shift.x + drift.x) * strength,
    y: (shift.y * POINTER_VERTICAL_FACTOR + drift.y) * strength,
  };
}

/** Смещение в долях кадра → пиксели экрана на единицу глубины (метки HUD едут с планом). */
export function toScreenShift(offset: LiveVector, width: number, height: number): LiveVector {
  return { x: offset.x * width, y: offset.y * height };
}
