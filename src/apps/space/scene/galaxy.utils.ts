import { BackdropSlot, getSlotPoints } from '@modules/space-assets';
import type { Sector } from '@modules/content';
import type { ScreenPoint, SpaceBackdrop } from '@modules/space-assets';

import { DEFAULT_LABEL_OFFSET, GALAXY_LABEL_OFFSETS } from './scene.constants.ts';
import type { SceneAnchor } from './scene.types.ts';

/**
 * Метки содержимого одного вида: элементы по порядку занимают точки этого вида на фоне, элемент без
 * свободной точки на карте не показывается (его открывает ряд под сценой).
 */
export function buildSlotAnchors(
  ids: readonly string[],
  slot: BackdropSlot,
  backdrop?: SpaceBackdrop,
): SceneAnchor[] {
  const points = backdrop ? getSlotPoints(backdrop, slot) : [];
  return ids.flatMap((id, index) => {
    const point = points[index];
    return point ? [{ id, point: { u: point.u, v: point.v } }] : [];
  });
}

/** Метки систем на карте галактики: системы в порядке контента занимают точки станций. */
export function buildGalaxyAnchors(
  sectors: readonly Sector[],
  backdrop?: SpaceBackdrop,
): SceneAnchor[] {
  return buildSlotAnchors(
    sectors.map((sector) => sector.id),
    BackdropSlot.STATION,
    backdrop,
  );
}

/** Сдвиг подписи станции от её площадки; у неизвестной системы — справа сверху. */
export function getLabelOffset(id: string): ScreenPoint {
  const offsets: Readonly<Record<string, ScreenPoint>> = GALAXY_LABEL_OFFSETS;
  return offsets[id] ?? DEFAULT_LABEL_OFFSET;
}
