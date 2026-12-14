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

/** Голо-эмблема: эллипс с центром `center` и полуосями в пикселях исходника, оборот за `period`. */
function rotor(center: FramePoint, radiusX: number, radiusY: number, period: number): LiveEffect {
  return {
    kind: LiveEffectKind.ROTOR,
    at: center,
    radiusX,
    radiusY,
    strength: 0.9,
    period,
    phase: 0,
    depth: 0.8,
    tint: CYAN_TINT,
  };
}

/** Маяк на шпиле станции: ближний план, общий ритм со сдвигом фазы. */
function spireBeacon(point: FramePoint, phase: number, tint: LiveTint): LiveEffect {
  return {
    kind: LiveEffectKind.BEACON,
    at: point,
    radius: 3.2,
    period: BEACON_PERIOD,
    phase,
    depth: 0.8,
    tint,
  };
}

/** Огонь бежит по кольцу посадочной площадки или шпиля. */
function runningRing(
  center: FramePoint,
  radiusX: number,
  radiusY: number,
  tint: LiveTint = CYAN_TINT,
): LiveEffect {
  return {
    kind: LiveEffectKind.RING,
    at: center,
    radiusX,
    radiusY,
    strength: 0.8,
    period: (2 * Math.PI) / 1.4,
    phase: 0,
    depth: 0.8,
    tint,
  };
}

/** HELIX (9.R16c): вращаются эмблема центрального купола и глобус левого, кольца, маяк, челноки. */
export const HELIX_EFFECTS: readonly LiveEffect[] = [
  rotor(at(0.503, 0.355), 70, 31, 9),
  rotor(at(0.297, 0.503), 44, 44, 12),
  runningRing(at(0.482, 0.185), 82, 12),
  runningRing(at(0.083, 0.595), 52, 10),
  runningRing(at(0.917, 0.712), 49, 10),
  spireBeacon(at(0.482, 0.012), 0, BEACON_TINT),
  {
    kind: LiveEffectKind.GLOW,
    at: at(0.688, 0.564),
    radiusX: 50,
    radiusY: 25,
    strength: 0.2,
    period: (2 * Math.PI) / 0.9,
    phase: 0,
    depth: 0.8,
    tint: CYAN_TINT,
  },
  shuttle(at(1.04, 0.3), at(0.93, 0.36), at(0.86, 0.42), {
    period: 10,
    phase: 0,
    depth: 0.75,
    tint: CYAN_TINT,
  }),
  shuttle(at(0.36, 0.4), at(0.42, 0.28), at(0.6, 0.27), {
    period: 12,
    phase: 0.5,
    depth: 0.8,
    tint: WARM_TINT,
  }),
];

/** ECHO (9.R16c): вращаются кольца голо-эмблемы, дышит луч башни, маяки шпилей, челноки. */
export const ECHO_EFFECTS: readonly LiveEffect[] = [
  rotor(at(0.505, 0.37), 122, 78, 8),
  {
    kind: LiveEffectKind.GLOW,
    at: at(0.495, 0.06),
    radiusX: 8,
    radiusY: 70,
    strength: 0.35,
    period: (2 * Math.PI) / 1.2,
    phase: 0,
    depth: 0.8,
    tint: CYAN_TINT,
  },
  spireBeacon(at(0.294, 0.2), 0, CYAN_TINT),
  spireBeacon(at(0.589, 0.207), 0.3, CYAN_TINT),
  spireBeacon(at(0.722, 0.25), 0.6, CYAN_TINT),
  spireBeacon(at(0.455, 0.083), 0.15, BEACON_TINT),
  shuttle(at(-0.04, 0.35), at(0.1, 0.3), at(0.2, 0.4), {
    period: 11,
    phase: 0,
    depth: 0.75,
    tint: CYAN_TINT,
  }),
  shuttle(at(1.04, 0.62), at(0.93, 0.55), at(0.86, 0.52), {
    period: 9,
    phase: 0.45,
    depth: 0.75,
    tint: CYAN_TINT,
  }),
];

/** Свечение окна или купола станции: ближний план, дыхание с периодом `period`. */
function windowGlow(
  center: FramePoint,
  radiusX: number,
  radiusY: number,
  tint: LiveTint,
): LiveEffect {
  return {
    kind: LiveEffectKind.GLOW,
    at: center,
    radiusX,
    radiusY,
    strength: 0.25,
    period: (2 * Math.PI) / 0.9,
    phase: 0,
    depth: 0.8,
    tint,
  };
}

/** CHRONOS (9.R16c): огонь бежит по кольцу шпиля и площадкам, дышит купол, маяки, челноки. */
export const CHRONOS_EFFECTS: readonly LiveEffect[] = [
  runningRing(at(0.39, 0.148), 113, 15, WARM_TINT),
  runningRing(at(0.781, 0.583), 146, 30, WARM_TINT),
  runningRing(at(0.11, 0.555), 128, 24, WARM_TINT),
  windowGlow(at(0.59, 0.45), 70, 30, WARM_TINT),
  spireBeacon(at(0.383, 0.008), 0, BEACON_TINT),
  spireBeacon(at(0.687, 0.31), 0.4, BEACON_TINT),
  shuttle(at(1.04, 0.42), at(0.94, 0.5), at(0.8, 0.57), {
    period: 10,
    phase: 0,
    depth: 0.75,
    tint: WARM_TINT,
  }),
  shuttle(at(-0.04, 0.3), at(0.05, 0.42), at(0.11, 0.54), {
    period: 12,
    phase: 0.5,
    depth: 0.75,
    tint: CYAN_TINT,
  }),
];

/** ASTERION (9.R16c): вращаются голо-ядро хаба и эмблема купола, кольцо дока, маяк, челноки. */
export const ASTERION_EFFECTS: readonly LiveEffect[] = [
  rotor(at(0.502, 0.36), 78, 38, 9),
  rotor(at(0.625, 0.6), 44, 35, 11),
  runningRing(at(0.779, 0.805), 61, 16),
  windowGlow(at(0.375, 0.685), 95, 12, CYAN_TINT),
  spireBeacon(at(0.502, 0.02), 0, BEACON_TINT),
  shuttle(at(1.04, 0.75), at(0.92, 0.8), at(0.8, 0.8), {
    period: 11,
    phase: 0,
    depth: 0.75,
    tint: CYAN_TINT,
  }),
  shuttle(at(0.3, -0.04), at(0.38, 0.12), at(0.46, 0.22), {
    period: 13,
    phase: 0.45,
    depth: 0.75,
    tint: WARM_TINT,
  }),
];
