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
function screen(
  from: FramePoint,
  to: FramePoint,
  phase: number,
  depth: number,
  tint: LiveTint = LAB_TINT,
): LiveEffect {
  return {
    kind: LiveEffectKind.SCREEN,
    area: rect(from, to),
    strength: 0.55,
    period: 1 / 0.35,
    phase,
    depth,
    tint,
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

/** Лампа: решает, подмигнуть ли, 7 раз в секунду, темнеет с вероятностью 0.1. */
function lamp(from: FramePoint, to: FramePoint, depth: number, tint: LiveTint): LiveEffect {
  return {
    kind: LiveEffectKind.FLICKER,
    area: rect(from, to),
    strength: 0.45,
    chance: 0.1,
    period: 1 / 7,
    phase: 0,
    depth,
    tint,
  };
}

/** Световая полоса: мерцание поднимается, как в колонне G-02. */
function lightBar(from: FramePoint, to: FramePoint, depth: number, tint: LiveTint): LiveEffect {
  return {
    kind: LiveEffectKind.BEAM,
    area: rect(from, to),
    strength: 0.3,
    period: BEAM_PERIOD,
    phase: 0,
    depth,
    tint,
  };
}

/** Медленное свечение (1.3 рад/с, как планка стола G-02). */
function softGlow(
  point: FramePoint,
  radii: { x: number; y: number },
  look: { strength: number; depth: number; tint: LiveTint },
): LiveEffect {
  return {
    kind: LiveEffectKind.GLOW,
    at: point,
    radiusX: radii.x,
    radiusY: radii.y,
    period: (2 * Math.PI) / 1.3,
    phase: 0,
    ...look,
  };
}

/** Фиолетовый свет башен пещеры G-01. */
const CAVE_TINT: LiveTint = [0.7, 0.45, 1];
/** Салатовый свет сборочного цеха G-03. */
const ASSEMBLY_TINT: LiveTint = [0.7, 1, 0.35];
/** Тёплый свет настольных ламп амфитеатра G-05. */
const DESK_LAMP_TINT: LiveTint = [1, 0.7, 0.35];

/**
 * G-01 — пещера-серверная (9.R16d2): кольцо эмиттера на платформе, экраны пультов (ближний план),
 * огни дальней башни, палуба и фиолетовая полоса правой башни (средний план).
 */
export const CASE_G01_EFFECTS: readonly LiveEffect[] = [
  {
    kind: LiveEffectKind.RING,
    at: at(0.265, 0.64),
    radiusX: 300,
    radiusY: 40,
    strength: 0.6,
    period: (2 * Math.PI) / 1.6,
    phase: 0,
    depth: 0.8,
    tint: LAB_TINT,
  },
  screen(at(0.016, 0.574), at(0.075, 0.619), 0, 0.8),
  screen(at(0.099, 0.561), at(0.146, 0.601), 0.2, 0.8),
  screen(at(0.399, 0.583), at(0.443, 0.619), 0.4, 0.8),
  screen(at(0.458, 0.568), at(0.481, 0.597), 0.6, 0.8),
  screen(at(0.479, 0.601), at(0.518, 0.628), 0.8, 0.8),
  lamp(at(0.31, 0.325), at(0.36, 0.345), 0.05, LAB_TINT),
  lightBar(at(0.851, 0.4), at(0.869, 0.53), 0.42, CAVE_TINT),
  softGlow(at(0.855, 0.25), { x: 170, y: 20 }, { strength: 0.25, depth: 0.42, tint: LAB_TINT }),
];

/**
 * G-03 — сборка в невесомости (9.R16d2): свечение вокруг рамки-эмиттера, искры на захвате левого
 * манипулятора, мониторы и кромка платформы (ближний план), лампы потолка и световые полосы.
 */
export const CASE_G03_EFFECTS: readonly LiveEffect[] = [
  softGlow(
    at(0.385, 0.415),
    { x: 140, y: 120 },
    { strength: 0.15, depth: 0.07, tint: ASSEMBLY_TINT },
  ),
  {
    kind: LiveEffectKind.SPARKS,
    area: rect(at(0.31, 0.385), at(0.33, 0.41)),
    cell: 12,
    density: 0.45,
    // Сварочная головка вспыхивает 14 раз в секунду, как в G-02.
    period: 1 / 14,
    phase: 0,
    depth: 0.42,
    tint: [0.85, 1, 0.7],
  },
  screen(at(0.096, 0.601), at(0.146, 0.656), 0, 0.8),
  screen(at(0.224, 0.63), at(0.269, 0.667), 0.25, 0.8),
  screen(at(0.44, 0.698), at(0.484, 0.747), 0.5, 0.8),
  screen(at(0.519, 0.743), at(0.563, 0.787), 0.75, 0.8),
  softGlow(at(0.25, 0.72), { x: 330, y: 55 }, { strength: 0.12, depth: 0.8, tint: ASSEMBLY_TINT }),
  lamp(at(0.245, 0.055), at(0.31, 0.075), 0.15, ASSEMBLY_TINT),
  lamp(at(0.36, 0.09), at(0.45, 0.135), 0.15, ASSEMBLY_TINT),
  lightBar(at(0.005, 0.27), at(0.022, 0.39), 0.2, ASSEMBLY_TINT),
  lightBar(at(0.458, 0.875), at(0.48, 0.975), 0.8, ASSEMBLY_TINT),
];

/**
 * G-05 — амфитеатр ревью (9.R16d2): большой экран с галактикой, голограмма над круглым столом,
 * планшеты первого и второго рядов, настольные лампы и кольцо света под потолком.
 */
export const CASE_G05_EFFECTS: readonly LiveEffect[] = [
  {
    kind: LiveEffectKind.SCREEN,
    area: rect(at(0.075, 0.1), at(0.345, 0.42)),
    strength: 0.25,
    period: 1 / 0.35,
    phase: 0,
    depth: 0.06,
    tint: LAB_TINT,
  },
  hologram(at(0.49, 0.54), { x: 190, y: 50 }, 0, { strength: 0.3, depth: 0.12 }),
  screen(at(0.6, 0.856), at(0.672, 0.929), 0, 0.8),
  screen(at(0.349, 0.72), at(0.386, 0.761), 0.3, 0.42),
  screen(at(0.571, 0.729), at(0.609, 0.761), 0.6, 0.42),
  lamp(at(0.469, 0.765), at(0.51, 0.787), 0.42, DESK_LAMP_TINT),
  lamp(at(0.873, 0.847), at(0.927, 0.878), 0.8, DESK_LAMP_TINT),
  softGlow(
    at(0.385, 0.03),
    { x: 250, y: 25 },
    { strength: 0.2, depth: 0.05, tint: DESK_LAMP_TINT },
  ),
];

/** Бегущее кольцо эмиттера (1.6 рад/с, как в G-01). */
function ring(
  point: FramePoint,
  radii: { x: number; y: number },
  look: { strength: number; depth: number; tint: LiveTint },
): LiveEffect {
  return {
    kind: LiveEffectKind.RING,
    at: point,
    radiusX: radii.x,
    radiusY: radii.y,
    period: (2 * Math.PI) / 1.6,
    phase: 0,
    ...look,
  };
}

/** Оранжевый свет пультовой над ареной G-06. */
const ARENA_TINT: LiveTint = [1, 0.6, 0.25];
/** Латунь и лампы оранжереи H-01. */
const BRASS_TINT: LiveTint = [1, 0.65, 0.3];
/** Бирюзовые кристаллы оранжереи H-01. */
const GREENHOUSE_TINT: LiveTint = [0.35, 1, 0.8];
/** Тёплый белый свет ламп ателье H-02 и детской H-03. */
const WARM_LAMP_TINT: LiveTint = [1, 0.78, 0.55];
/** Розовые кристаллы и подсветка ателье H-02. */
const ROSE_TINT: LiveTint = [1, 0.55, 0.65];
/** Бирюзовый свет детской лаборатории H-03. */
const TREE_TINT: LiveTint = [0.4, 1, 0.9];

/**
 * G-06 — пультовая над ареной (9.R16d3): бегущее кольцо эмиттера и экраны пультов (стол — средний
 * план), настольная лампа; за стеклом — подвесные экраны арены, кольцо огней и сцена (дальний).
 */
export const CASE_G06_EFFECTS: readonly LiveEffect[] = [
  ring(at(0.3, 0.675), { x: 150, y: 22 }, { strength: 0.6, depth: 0.42, tint: ARENA_TINT }),
  softGlow(at(0.3, 0.66), { x: 90, y: 40 }, { strength: 0.2, depth: 0.42, tint: ARENA_TINT }),
  screen(at(0.01, 0.56), at(0.15, 0.66), 0, 0.42),
  screen(at(0.16, 0.63), at(0.2, 0.68), 0.2, 0.42),
  screen(at(0.07, 0.355), at(0.155, 0.445), 0.4, 0.42),
  screen(at(0.44, 0.63), at(0.48, 0.68), 0.1, 0.42),
  screen(at(0.53, 0.6), at(0.565, 0.665), 0.8, 0.42),
  screen(at(0.6, 0.565), at(0.695, 0.67), 0.6, 0.42),
  screen(at(0.915, 0.51), at(0.995, 0.6), 0.3, 0.42),
  lamp(at(0.82, 0.62), at(0.87, 0.65), 0.42, ARENA_TINT),
  {
    kind: LiveEffectKind.SCREEN,
    area: rect(at(0.465, 0.3), at(0.73, 0.39)),
    strength: 0.25,
    period: 1 / 0.35,
    phase: 0.5,
    depth: 0.05,
    tint: [0.7, 0.6, 1],
  },
  softGlow(at(0.6, 0.27), { x: 330, y: 20 }, { strength: 0.15, depth: 0.05, tint: ARENA_TINT }),
  softGlow(at(0.6, 0.55), { x: 300, y: 25 }, { strength: 0.15, depth: 0.05, tint: ARENA_TINT }),
];

/**
 * H-01 — оранжерея-библиотека (9.R16d3): латунная сфера-эмиттер, планшет, настольная лампа и
 * террариум на столе (средний план), кристаллы на полках, лампы под куполом, огни лестницы.
 */
export const CASE_H01_EFFECTS: readonly LiveEffect[] = [
  softGlow(at(0.305, 0.535), { x: 60, y: 60 }, { strength: 0.3, depth: 0.42, tint: BRASS_TINT }),
  screen(at(0.39, 0.63), at(0.48, 0.69), 0, 0.42),
  lamp(at(0.11, 0.44), at(0.2, 0.49), 0.42, BRASS_TINT),
  softGlow(
    at(0.53, 0.645),
    { x: 60, y: 40 },
    { strength: 0.12, depth: 0.42, tint: GREENHOUSE_TINT },
  ),
  softGlow(
    at(0.175, 0.575),
    { x: 40, y: 25 },
    { strength: 0.3, depth: 0.42, tint: GREENHOUSE_TINT },
  ),
  softGlow(
    at(0.115, 0.21),
    { x: 45, y: 35 },
    { strength: 0.3, depth: 0.05, tint: GREENHOUSE_TINT },
  ),
  softGlow(at(0.41, 0.46), { x: 30, y: 30 }, { strength: 0.3, depth: 0.05, tint: GREENHOUSE_TINT }),
  softGlow(at(0.45, 0.55), { x: 30, y: 25 }, { strength: 0.3, depth: 0.05, tint: GREENHOUSE_TINT }),
  softGlow(at(0.96, 0.12), { x: 40, y: 30 }, { strength: 0.3, depth: 0.05, tint: GREENHOUSE_TINT }),
  lamp(at(0.205, 0.08), at(0.27, 0.11), 0.05, BRASS_TINT),
  lamp(at(0.66, 0.08), at(0.74, 0.12), 0.05, BRASS_TINT),
  lamp(at(0.69, 0.2), at(0.74, 0.23), 0.05, BRASS_TINT),
  lightBar(at(0.8, 0.3), at(0.93, 0.68), 0.05, BRASS_TINT),
];

/**
 * H-02 — ателье (9.R16d3): кольцевая лампа и платформа-эмиттер на верстаке (ближний план),
 * кристаллы на полках (средний), витрина, лампы, колонна и стойка в глубине (дальний).
 */
export const CASE_H02_EFFECTS: readonly LiveEffect[] = [
  ring(at(0.34, 0.27), { x: 165, y: 22 }, { strength: 0.5, depth: 0.8, tint: WARM_LAMP_TINT }),
  ring(at(0.34, 0.615), { x: 110, y: 20 }, { strength: 0.45, depth: 0.8, tint: WARM_LAMP_TINT }),
  screen(at(0, 0.47), at(0.025, 0.55), 0.2, 0.42),
  softGlow(at(0.11, 0.145), { x: 40, y: 35 }, { strength: 0.3, depth: 0.42, tint: ROSE_TINT }),
  softGlow(at(0.115, 0.27), { x: 30, y: 30 }, { strength: 0.3, depth: 0.42, tint: ROSE_TINT }),
  softGlow(at(0.045, 0.375), { x: 40, y: 35 }, { strength: 0.3, depth: 0.42, tint: ROSE_TINT }),
  softGlow(at(0.465, 0.24), { x: 30, y: 25 }, { strength: 0.3, depth: 0.42, tint: ROSE_TINT }),
  softGlow(at(0.58, 0.3), { x: 60, y: 120 }, { strength: 0.12, depth: 0.05, tint: WARM_LAMP_TINT }),
  lamp(at(0.925, 0.465), at(0.955, 0.49), 0.05, WARM_LAMP_TINT),
  lamp(at(0.785, 0.53), at(0.8, 0.56), 0.05, WARM_LAMP_TINT),
  lightBar(at(0.955, 0.3), at(0.965, 0.39), 0.05, WARM_LAMP_TINT),
  softGlow(at(0.86, 0.67), { x: 110, y: 15 }, { strength: 0.15, depth: 0.05, tint: ROSE_TINT }),
  softGlow(at(0.72, 0.035), { x: 110, y: 12 }, { strength: 0.15, depth: 0.05, tint: ROSE_TINT }),
];

/**
 * H-03 — детская лаборатория-дерево (9.R16d3): кольцо-эмиттер в полу и кольцевая лампа на
 * потолке, голо-глобус и монитор на верстаке, фонарик на полу, лампочки и подсветка полок.
 */
export const CASE_H03_EFFECTS: readonly LiveEffect[] = [
  ring(at(0.42, 0.74), { x: 450, y: 47 }, { strength: 0.45, depth: 0.1, tint: WARM_LAMP_TINT }),
  ring(at(0.355, 0.075), { x: 145, y: 40 }, { strength: 0.5, depth: 0.05, tint: TREE_TINT }),
  hologram(at(0.885, 0.43), { x: 55, y: 55 }, 0, { strength: 0.4, depth: 0.05 }),
  screen(at(0.79, 0.46), at(0.84, 0.495), 0.3, 0.05, TREE_TINT),
  lightBar(at(0.41, 0.58), at(0.45, 0.64), 0.05, TREE_TINT),
  lamp(at(0.78, 0.415), at(0.8, 0.435), 0.05, WARM_LAMP_TINT),
  lamp(at(0.715, 0.055), at(0.735, 0.075), 0.05, WARM_LAMP_TINT),
  lamp(at(0.465, 0.165), at(0.48, 0.185), 0.05, WARM_LAMP_TINT),
  softGlow(at(0.88, 0.07), { x: 80, y: 12 }, { strength: 0.15, depth: 0.05, tint: WARM_LAMP_TINT }),
  softGlow(at(0.6, 0.2), { x: 110, y: 12 }, { strength: 0.15, depth: 0.05, tint: WARM_LAMP_TINT }),
  softGlow(
    at(0.17, 0.48),
    { x: 120, y: 15 },
    { strength: 0.15, depth: 0.05, tint: WARM_LAMP_TINT },
  ),
];

/** Янтарный свет латуни старого цеха G-04. */
const AMBER_TINT: LiveTint = [1, 0.62, 0.28];
/** Бирюзовые панели нового цеха G-04. */
const FACTORY_CYAN_TINT: LiveTint = [0.35, 0.9, 1];
/** Ледяной свет кристалла обсерватории H-04. */
const CRYSTAL_ICE_TINT: LiveTint = [0.6, 0.78, 1];

/**
 * G-04 — старый цех (9.R15c): линза-эмиттер и огни основания машины (средний план), бирюзовые
 * колонны и полосы стен, лампы под балконом, мониторы столов и фонарь у окна (дальний).
 */
export const CASE_G04_EFFECTS: readonly LiveEffect[] = [
  softGlow(at(0.362, 0.485), { x: 55, y: 55 }, { strength: 0.35, depth: 0.42, tint: AMBER_TINT }),
  lamp(at(0.27, 0.86), at(0.285, 0.875), 0.42, AMBER_TINT),
  lamp(at(0.355, 0.86), at(0.37, 0.875), 0.42, AMBER_TINT),
  lightBar(at(0.155, 0.53), at(0.18, 0.7), 0.05, FACTORY_CYAN_TINT),
  lightBar(at(0.548, 0.6), at(0.556, 0.745), 0.05, FACTORY_CYAN_TINT),
  lightBar(at(0.9, 0.2), at(0.912, 0.36), 0.05, FACTORY_CYAN_TINT),
  lamp(at(0.04, 0.49), at(0.09, 0.505), 0.05, AMBER_TINT),
  lamp(at(0.02, 0.07), at(0.09, 0.1), 0.05, AMBER_TINT),
  screen(at(0.675, 0.69), at(0.697, 0.715), 0.2, 0.05, FACTORY_CYAN_TINT),
  screen(at(0.81, 0.69), at(0.832, 0.715), 0.6, 0.05, FACTORY_CYAN_TINT),
  lamp(at(0.763, 0.612), at(0.776, 0.64), 0.05, AMBER_TINT),
];

/**
 * H-04 — обсерватория над архивом (9.R15c): хрустальный постамент-эмиттер (средний план), кольцо
 * в полу, экран и стеклянная сфера справа, синяя ниша, колба и огни галереи (дальний).
 */
export const CASE_H04_EFFECTS: readonly LiveEffect[] = [
  softGlow(
    at(0.33, 0.55),
    { x: 60, y: 130 },
    { strength: 0.3, depth: 0.42, tint: CRYSTAL_ICE_TINT },
  ),
  ring(at(0.32, 0.885), { x: 400, y: 35 }, { strength: 0.4, depth: 0.05, tint: CRYSTAL_ICE_TINT }),
  screen(at(0.835, 0.575), at(0.885, 0.64), 0.4, 0.05),
  softGlow(
    at(0.96, 0.63),
    { x: 40, y: 45 },
    { strength: 0.2, depth: 0.05, tint: CRYSTAL_ICE_TINT },
  ),
  softGlow(at(0.5, 0.5), { x: 25, y: 30 }, { strength: 0.3, depth: 0.05, tint: CRYSTAL_ICE_TINT }),
  lightBar(at(0.24, 0.65), at(0.25, 0.73), 0.05, CRYSTAL_ICE_TINT),
  softGlow(at(0.02, 0.62), { x: 30, y: 30 }, { strength: 0.3, depth: 0.05, tint: WARM_LAMP_TINT }),
  softGlow(at(0.5, 0.42), { x: 300, y: 10 }, { strength: 0.15, depth: 0.05, tint: WARM_LAMP_TINT }),
  softGlow(at(0.8, 0.6), { x: 140, y: 10 }, { strength: 0.15, depth: 0.05, tint: WARM_LAMP_TINT }),
];
