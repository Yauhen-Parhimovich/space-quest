import { HologramAsset } from '@modules/space-assets';

import { MissionLayer } from '../mission.enums.ts';
import { LabelSide } from './hologram.enums.ts';
import type { CaseHologramRegistry } from './hologram.types.ts';

/**
 * Голограммы кейсов (10.S8; макет 10.D8 — прототип `lab-holograms.html`, константа `HOLO`):
 * посадка на комнату и узлы меток слоёв. Заполняется партиями: G-01 → FORGE → HELIX.
 */
export const MISSION_HOLOGRAMS: CaseHologramRegistry = {
  // Пещера-серверная: остриё — на кольце в мостике; сверху три API, кольцо-шлюз, поток вниз.
  'G-01': {
    asset: HologramAsset.CASE_G01,
    size: { width: 1086, height: 1448 },
    anchor: { u: 0.503, v: 0.956 },
    base: { u: 0.27, v: 0.665 },
    height: 0.46,
    tone: '#6f8cff',
    nodes: {
      // В `HOLO` — v 0.22: на 1280×800 метка уходила под шапку миссии; ниже по той же колонне API.
      [MissionLayer.BRIEF]: { at: { u: 0.34, v: 0.32 }, side: LabelSide.START },
      [MissionLayer.ENGINEERING]: { at: { u: 0.5, v: 0.48 }, side: LabelSide.END },
      [MissionLayer.EXPLORE]: { at: { u: 0.5, v: 0.7 }, side: LabelSide.START },
    },
  },
};

/** Верх конуса проектора — доля высоты голограммы от её верха. */
export const CONE_TOP = 0.38;

/** Полуширина конуса у верха — доля ширины голограммы. */
export const CONE_HALF_WIDTH = 0.42;

/** Радиус свечения у точки посадки — доля ширины голограммы. */
export const POOL_RADIUS = 0.32;
