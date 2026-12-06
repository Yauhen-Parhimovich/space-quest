import { BackdropSlot, getSlotPoints } from '@modules/renderer-three';
import type { Sector } from '@modules/content';
import type { ScreenPoint, SpaceBackdrop } from '@modules/renderer-three';

import { DEFAULT_LABEL_OFFSET, GALAXY_LABEL_OFFSETS } from './scene.constants.ts';
import type { GalaxyAnchor } from './scene.types.ts';

/**
 * Метки систем на голо-столе: системы в порядке контента занимают точки станций по порядку,
 * система без свободной точки на карте не показывается (её открывает ряд систем).
 */
export function buildGalaxyAnchors(
  sectors: readonly Sector[],
  backdrop?: SpaceBackdrop,
): GalaxyAnchor[] {
  const points = backdrop ? getSlotPoints(backdrop, BackdropSlot.STATION) : [];
  return sectors.flatMap((sector, index) => {
    const point = points[index];
    return point ? [{ id: sector.id, point: { u: point.u, v: point.v } }] : [];
  });
}

/** Сдвиг подписи станции от её площадки; у неизвестной системы — справа сверху. */
export function getLabelOffset(id: string): ScreenPoint {
  const offsets: Readonly<Record<string, ScreenPoint>> = GALAXY_LABEL_OFFSETS;
  return offsets[id] ?? DEFAULT_LABEL_OFFSET;
}

/**
 * Дуга перелёта в SVG: квадратичная кривая от центра стола к станции, вершина поднята над
 * серединой на треть длины — курс читается как полёт над картой, а не прямая.
 */
export function buildArcPath(from: ScreenPoint, to: ScreenPoint): string {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const controlX = (from.x + to.x) / 2;
  const controlY = Math.min(from.y, to.y) - length / 3;
  return `M ${round(from.x)} ${round(from.y)} Q ${round(controlX)} ${round(controlY)} ${round(to.x)} ${round(to.y)}`;
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}
