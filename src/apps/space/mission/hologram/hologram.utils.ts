import type { FramePoint, PixelSize, ScreenPoint, SpaceBackdrop } from '@modules/space-assets';

import { CONE_HALF_WIDTH, CONE_TOP, MISSION_HOLOGRAMS, POOL_RADIUS } from './hologram.constants.ts';
import type { CoreFrame } from '../mission.types.ts';
import type { CaseHologram, HologramLayout, PlacedHologram } from './hologram.types.ts';

/** Голограмма кейса; у кейса без неё — `undefined` (остаётся SVG-ядро). */
export function findCaseHologram(caseId: string): CaseHologram | undefined {
  return MISSION_HOLOGRAMS[caseId];
}

/**
 * Кадр голограммы на комнате в долях её кадра: высота — доля высоты комнаты, ширина — по
 * пропорциям картинки, точка картинки `anchor` совпадает с точкой комнаты `base`.
 */
export function getHologramFrame(hologram: CaseHologram, room: PixelSize): CoreFrame {
  const { anchor, base, height, size } = hologram;
  const width = (height * room.height * size.width) / size.height / room.width;
  const from = { u: base.u - anchor.u * width, v: base.v - anchor.v * height };
  return { from, to: { u: from.u + width, v: from.v + height } };
}

/** Голограмма кейса на его комнате с кадром; без голограммы или до фона — `undefined`. */
export function placeCaseHologram(
  caseId: string,
  backdrop?: SpaceBackdrop,
): PlacedHologram | undefined {
  const hologram = findCaseHologram(caseId);
  return hologram && backdrop
    ? { hologram, frame: getHologramFrame(hologram, backdrop.size) }
    : undefined;
}

/** Точка картинки голограммы (доли её кадра) в долях кадра комнаты. */
export function toRoomPoint(frame: CoreFrame, point: FramePoint): FramePoint {
  return {
    u: frame.from.u + point.u * (frame.to.u - frame.from.u),
    v: frame.from.v + point.v * (frame.to.v - frame.from.v),
  };
}

/**
 * Раскладка голограммы в пикселях по углам её кадра и точке посадки: конус — от точки посадки
 * до `CONE_TOP` голограммы, свечение — круг вокруг точки посадки.
 */
export function getHologramLayout(
  from: ScreenPoint,
  to: ScreenPoint,
  base: ScreenPoint,
): HologramLayout {
  const width = to.x - from.x;
  const height = to.y - from.y;
  const coneTop = from.y + height * CONE_TOP;
  const coneHalf = width * CONE_HALF_WIDTH;
  const poolRadius = width * POOL_RADIUS;
  return {
    body: { left: from.x, top: from.y, width, height },
    cone: {
      left: base.x - coneHalf,
      top: coneTop,
      width: coneHalf * 2,
      height: Math.max(0, base.y - coneTop),
    },
    pool: {
      left: base.x - poolRadius,
      top: base.y - poolRadius,
      width: poolRadius * 2,
      height: poolRadius * 2,
    },
  };
}
