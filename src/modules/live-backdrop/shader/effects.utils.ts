import { LiveEffectKind } from '@modules/space-assets';
import type { LiveEffect } from '@modules/space-assets';

import { LIVE_EFFECT_LIMIT, LIVE_EFFECT_VECTORS } from '../model';
import { LIVE_EFFECT_CODES } from './effects.constants.ts';

/** Детали сцены для uniform `uFx`: по 3 vec4 на деталь, `count` — сколько слотов занято. */
export type PackedLiveEffects = { data: Float32Array; count: number };

/** Глубина в дробной части кода вида: строго меньше 1. */
const maxPackedDepth = 0.999;

/** Векторы `a`, `b` детали (без `c`): раскладка — в `LIVE_EFFECTS_SHADER`. */
function toVectors(effect: LiveEffect): number[] {
  if (effect.kind === LiveEffectKind.SHUTTLE) {
    return [effect.from.u, effect.from.v, effect.via.u, effect.via.v, effect.to.u, effect.to.v];
  }
  if (effect.kind === LiveEffectKind.BEACON) {
    return [effect.at.u, effect.at.v, effect.radius, 0, 0, 0];
  }
  if (effect.kind === LiveEffectKind.LASER) {
    return [effect.from.u, effect.from.v, effect.to.u, effect.to.v, effect.strength, 0];
  }
  if ('area' in effect) {
    const corners = [
      effect.area.x,
      effect.area.y,
      effect.area.x + effect.area.width,
      effect.area.y + effect.area.height,
    ];
    if (effect.kind === LiveEffectKind.SPARKS) {
      return [...corners, effect.cell, effect.density];
    }
    return [
      ...corners,
      effect.strength,
      effect.kind === LiveEffectKind.FLICKER ? effect.chance : 0,
    ];
  }
  return [effect.at.u, effect.at.v, effect.radiusX, effect.radiusY, effect.strength, 0];
}

/**
 * Укладывает детали в массив uniform: `a`, `b` (последние два числа `b` — период и фаза), `c` —
 * цвет и код вида с глубиной плана в дробной части. Сверх `LIVE_EFFECT_LIMIT` — отбрасываются.
 */
export function packLiveEffects(effects: readonly LiveEffect[]): PackedLiveEffects {
  const used = effects.slice(0, LIVE_EFFECT_LIMIT);
  const data = new Float32Array(LIVE_EFFECT_LIMIT * LIVE_EFFECT_VECTORS * 4);
  for (const [index, effect] of used.entries()) {
    const depth = Math.min(Math.max(effect.depth, 0), maxPackedDepth);
    data.set(
      [
        ...toVectors(effect),
        effect.period,
        effect.phase,
        ...effect.tint,
        LIVE_EFFECT_CODES[effect.kind] + depth,
      ],
      index * LIVE_EFFECT_VECTORS * 4,
    );
  }
  return { data, count: used.length };
}
