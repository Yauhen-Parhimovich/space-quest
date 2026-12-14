import { LiveEffectKind } from '../registry';
import type { FramePoint, LiveEffect, LiveTint } from '../registry';

/*
 * Живые детали с разметкой (9.R16b) — перенесены из прототипа `live-backdrop-space` (одобрен
 * автором 13.12). Периоды прототипа заданы скоростью в рад/с: период = 2π / скорость.
 */

/** Точка кадра в долях исходника. */
function at(u: number, v: number): FramePoint {
  return { u, v };
}

/** Челнок: летит из `from` в `to` через `via` за `period` секунд. */
function shuttle(
  from: FramePoint,
  via: FramePoint,
  to: FramePoint,
  timing: { period: number; phase: number; depth: number; tint: LiveTint },
): LiveEffect {
  return { kind: LiveEffectKind.SHUTTLE, from, via, to, ...timing };
}

const WARM_TINT: LiveTint = [1, 0.7, 0.4];
const CYAN_TINT: LiveTint = [0.6, 0.9, 1];

/** Карта галактики: челноки между станциями (план станций карты в прототипе — 0.55). */
export const GALAXY_EFFECTS: readonly LiveEffect[] = [
  shuttle(at(0.245, 0.325), at(0.37, 0.17), at(0.5, 0.285), {
    period: 9,
    phase: 0,
    depth: 0.55,
    tint: WARM_TINT,
  }),
  shuttle(at(0.175, 0.5), at(0.2, 0.66), at(0.3, 0.655), {
    period: 11,
    phase: 0.4,
    depth: 0.55,
    tint: [0.5, 0.85, 1],
  }),
  shuttle(at(0.635, 0.415), at(0.66, 0.5), at(0.585, 0.57), {
    period: 8,
    phase: 0.7,
    depth: 0.55,
    tint: [1, 0.85, 0.5],
  }),
  shuttle(at(0.54, 0.585), at(0.66, 0.66), at(0.675, 0.72), {
    period: 12,
    phase: 0.2,
    depth: 0.55,
    tint: CYAN_TINT,
  }),
];

/** Маяки на шпилях: 2.4 рад/с. */
const BEACON_PERIOD = (2 * Math.PI) / 2.4;
const BEACON_TINT: LiveTint = [1, 0.3, 0.15];

/** FORGE: маяки, окно башни, кольцо левой платформы, сварка в доках, челноки к докам. */
export const FORGE_EFFECTS: readonly LiveEffect[] = [
  {
    kind: LiveEffectKind.BEACON,
    at: at(0.287, 0.035),
    radius: 3.5,
    period: BEACON_PERIOD,
    phase: 0,
    depth: 0.8,
    tint: BEACON_TINT,
  },
  {
    kind: LiveEffectKind.BEACON,
    at: at(0.815, 0.165),
    radius: 3.2,
    period: BEACON_PERIOD,
    // Сдвиг на 2 рад от первого маяка.
    phase: 2 / (2 * Math.PI),
    depth: 0.8,
    tint: BEACON_TINT,
  },
  {
    kind: LiveEffectKind.GLOW,
    at: at(0.27, 0.195),
    radiusX: 10,
    radiusY: 26,
    strength: 0.25,
    period: (2 * Math.PI) / 0.9,
    phase: 0,
    depth: 0.8,
    tint: [1, 0.55, 0.15],
  },
  {
    kind: LiveEffectKind.RING,
    at: at(0.093, 0.555),
    radiusX: 87,
    radiusY: 13.2,
    strength: 0.9,
    period: (2 * Math.PI) / 1.6,
    phase: 0,
    depth: 0.8,
    tint: [1, 0.6, 0.2],
  },
  {
    kind: LiveEffectKind.SPARKS,
    area: { x: 0.2, y: 0.37, width: 0.72, height: 0.15 },
    cell: 34,
    density: 0.035,
    // Новая россыпь вспышек 7 раз в секунду.
    period: 1 / 7,
    phase: 0,
    depth: 0.8,
    tint: [1, 0.85, 0.6],
  },
  // Челноки влетают из-за края кадра.
  shuttle(at(-0.04, 0.93), at(0.12, 0.7), at(0.36, 0.47), {
    period: 10,
    phase: 0,
    depth: 0.8,
    tint: CYAN_TINT,
  }),
  shuttle(at(0.58, -0.04), at(0.62, 0.2), at(0.64, 0.42), {
    period: 13,
    phase: 0.35,
    depth: 0.75,
    tint: [1, 0.8, 0.5],
  }),
  shuttle(at(1.04, 0.56), at(0.93, 0.52), at(0.8, 0.47), {
    period: 9.5,
    phase: 0.7,
    depth: 0.75,
    tint: CYAN_TINT,
  }),
  shuttle(at(0.47, 0.44), at(0.4, 0.25), at(0.2, -0.05), {
    period: 11,
    phase: 0.55,
    depth: 0.8,
    tint: WARM_TINT,
  }),
];
