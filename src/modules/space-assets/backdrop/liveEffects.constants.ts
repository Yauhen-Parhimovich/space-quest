import { LiveEffectKind } from '../registry';
import type { FramePoint, FrameRect, LiveEffect, LiveTint } from '../registry';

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

const CRYSTAL_TINT: LiveTint = [0.65, 0.5, 1];

/** Сигнал бежит по лучу связи от спутника к тарелке: дальний план, как сами спутники. */
function signal(from: FramePoint, to: FramePoint, period: number, phase: number): LiveEffect {
  const via = at((from.u + to.u) / 2, (from.v + to.v) / 2);
  return shuttle(from, via, to, { period, phase, depth: 0.3, tint: CYAN_TINT });
}

/** NEXUS (9.R16c): кристаллы дышат светом, кольцо вокруг главного, площадки доков, маяки, челноки. */
export const NEXUS_EFFECTS: readonly LiveEffect[] = [
  windowGlow(at(0.487, 0.24), 70, 150, CRYSTAL_TINT),
  windowGlow(at(0.208, 0.315), 35, 50, CRYSTAL_TINT),
  windowGlow(at(0.328, 0.417), 30, 40, CRYSTAL_TINT),
  windowGlow(at(0.696, 0.556), 40, 55, CRYSTAL_TINT),
  // Дальний кристалл стоит на фоне планеты — средний план.
  { ...windowGlow(at(0.771, 0.306), 35, 45, CRYSTAL_TINT), depth: 0.42 },
  runningRing(at(0.485, 0.263), 139, 21, CRYSTAL_TINT),
  runningRing(at(0.19, 0.625), 122, 26, CRYSTAL_TINT),
  runningRing(at(0.88, 0.476), 87, 17),
  spireBeacon(at(0.348, 0.17), 0, BEACON_TINT),
  spireBeacon(at(0.603, 0.17), 0.4, BEACON_TINT),
  shuttle(at(1.04, 0.6), at(0.95, 0.52), at(0.88, 0.48), {
    period: 10,
    phase: 0,
    depth: 0.75,
    tint: CYAN_TINT,
  }),
  shuttle(at(-0.04, 0.8), at(0.08, 0.7), at(0.19, 0.63), {
    period: 12,
    phase: 0.5,
    depth: 0.75,
    tint: WARM_TINT,
  }),
];

/** RELAY (9.R16c): маяки тарелок и шпиля, кольца площадок, окно модуля, сигналы по лучам связи. */
export const RELAY_EFFECTS: readonly LiveEffect[] = [
  spireBeacon(at(0.518, 0.209), 0, CYAN_TINT),
  spireBeacon(at(0.231, 0.339), 0.25, CYAN_TINT),
  spireBeacon(at(0.752, 0.411), 0.5, CYAN_TINT),
  spireBeacon(at(0.586, 0.537), 0.75, CYAN_TINT),
  spireBeacon(at(0.455, 0.012), 0.1, BEACON_TINT),
  runningRing(at(0.849, 0.587), 70, 14),
  runningRing(at(0.62, 0.709), 87, 17),
  windowGlow(at(0.222, 0.712), 44, 44, CYAN_TINT),
  signal(at(0.123, 0.139), at(0.38, 0.27), 6, 0),
  signal(at(0.776, 0.056), at(0.535, 0.2), 7, 0.3),
  signal(at(0.036, 0.444), at(0.215, 0.39), 5.5, 0.6),
  shuttle(at(1.04, 0.66), at(0.96, 0.62), at(0.88, 0.6), {
    period: 11,
    phase: 0.2,
    depth: 0.75,
    tint: WARM_TINT,
  }),
];

/** Голубой свет лабораторий (концепт G). */
const LAB_TINT: LiveTint = [0.35, 0.65, 1];

/** Прямоугольник кадра по углам в долях исходника. */
function rect(from: FramePoint, to: FramePoint): FrameRect {
  return { x: from.u, y: from.v, width: to.u - from.u, height: to.v - from.v };
}

/** Лазер: пульс 2.1 рад/с, блик пробегает отрезок за 4.5 с; `phase` разводит лазеры. */
function laser(from: FramePoint, to: FramePoint, phase: number, depth: number): LiveEffect {
  return {
    kind: LiveEffectKind.LASER,
    from,
    to,
    strength: 0.55,
    period: 1 / 0.22,
    phase,
    depth,
    tint: LAB_TINT,
  };
}

/** Экран: полоса обновления проходит его за ~2.9 с; `phase` разводит экраны. */
function screen(from: FramePoint, to: FramePoint, phase: number, depth: number): LiveEffect {
  return {
    kind: LiveEffectKind.SCREEN,
    area: rect(from, to),
    strength: 0.55,
    period: 1 / 0.35,
    phase,
    depth,
    tint: LAB_TINT,
  };
}

/** Мерцание колонны поднимается со скоростью прототипа: 0.7 клетки шума в секунду. */
const BEAM_PERIOD = 1 / 0.7;

/**
 * G-02 — чистая комната (9.R16d, из прототипа `live-backdrop-g02`, одобрен 13.12): лазеры зала,
 * искра на головке ближнего манипулятора, планшеты стола и мониторы, световая планка стола и
 * стеклянная плита, колонна в глубине и лампа под потолком.
 */
export const CASE_G02_EFFECTS: readonly LiveEffect[] = [
  laser(at(0, 0.367), at(0.721, 0.367), 0, 0.15),
  laser(at(0.257, 0.487), at(0.772, 0.489), 0.27, 0.3),
  laser(at(0.622, 0.308), at(0.984, 0.332), 0.49, 0.2),
  laser(at(0.789, 0.499), at(0.984, 0.332), 0.7, 0.3),
  {
    kind: LiveEffectKind.SPARKS,
    area: rect(at(0.231, 0.445), at(0.238, 0.458)),
    cell: 12,
    density: 0.45,
    // Сварочная головка вспыхивает 14 раз в секунду.
    period: 1 / 14,
    phase: 0,
    depth: 0.8,
    tint: [0.7, 0.85, 1],
  },
  screen(at(0.013, 0.553), at(0.12, 0.638), 0.06, 0.8),
  screen(at(0.525, 0.56), at(0.619, 0.638), 0.12, 0.8),
  screen(at(0.136, 0.446), at(0.171, 0.531), 0.18, 0.42),
  screen(at(0.795, 0.46), at(0.833, 0.516), 0.24, 0.42),
  {
    kind: LiveEffectKind.GLOW,
    at: at(0.697, 0.848),
    radiusX: 118,
    radiusY: 11,
    strength: 0.3,
    period: (2 * Math.PI) / 1.3,
    phase: 0,
    depth: 0.8,
    tint: LAB_TINT,
  },
  {
    kind: LiveEffectKind.GLOW,
    at: at(0.307, 0.659),
    radiusX: 258,
    radiusY: 40,
    strength: 0.12,
    period: (2 * Math.PI) / 1.7,
    phase: 0,
    depth: 0.8,
    tint: LAB_TINT,
  },
  {
    kind: LiveEffectKind.BEAM,
    area: rect(at(0.472, 0.266), at(0.53, 0.553)),
    strength: 0.3,
    period: BEAM_PERIOD,
    phase: 0,
    depth: 0.05,
    tint: LAB_TINT,
  },
  {
    kind: LiveEffectKind.FLICKER,
    area: rect(at(0.123, 0.066), at(0.172, 0.108)),
    strength: 0.45,
    chance: 0.1,
    // Лампа решает, подмигнуть ли, 7 раз в секунду.
    period: 1 / 7,
    phase: 0,
    depth: 0.2,
    tint: LAB_TINT,
  },
];

/** Голограмма: дуги делают оборот за 8 с; по умолчанию — на столе среднего плана. */
function hologram(
  point: FramePoint,
  radii: { x: number; y: number },
  phase: number,
  look: { strength: number; depth: number } = { strength: 0.5, depth: 0.42 },
): LiveEffect {
  return {
    kind: LiveEffectKind.ROTOR,
    at: point,
    radiusX: radii.x,
    radiusY: radii.y,
    period: 8,
    phase,
    tint: LAB_TINT,
    ...look,
  };
}

/**
 * Общая лаборатория `room-lab` (9.R16d): голограмма и луч в цилиндре, экраны пультов, мониторы и
 * голограммы боковых столов (огни стоек мерцают как звёзды, туманность в окнах течёт — в сцене).
 * Кольцо пола не размечено: деталь рисуется поверх планов и легла бы на пульты.
 */
export const LAB_EFFECTS: readonly LiveEffect[] = [
  hologram(at(0.5, 0.365), { x: 115, y: 115 }, 0, { strength: 0.35, depth: 0.8 }),
  {
    kind: LiveEffectKind.BEAM,
    area: rect(at(0.48, 0.107), at(0.52, 0.534)),
    strength: 0.35,
    period: BEAM_PERIOD,
    phase: 0,
    depth: 0.8,
    tint: LAB_TINT,
  },
  screen(at(0.3, 0.578), at(0.4, 0.673), 0, 0.8),
  screen(at(0.405, 0.6), at(0.6, 0.712), 0.3, 0.8),
  screen(at(0.603, 0.575), at(0.7, 0.68), 0.6, 0.8),
  screen(at(0.135, 0.448), at(0.185, 0.52), 0.15, 0.42),
  screen(at(0.9, 0.46), at(0.99, 0.543), 0.45, 0.42),
  hologram(at(0.062, 0.475), { x: 61, y: 46 }, 0),
  hologram(at(0.935, 0.507), { x: 61, y: 54 }, 0.5),
];
