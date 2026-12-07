import { BackdropSlot, getSlotPoints } from '@modules/renderer-three';
import type { SpaceBackdrop } from '@modules/renderer-three';

import { buildSlotAnchors } from './galaxy.utils.ts';
import type { SectorMark } from './scene.types.ts';

/**
 * Метки обзора сектора (9.D2.2): миссии кейсов по порядку занимают точки миссий станции, раздел
 * Professional — точку раздела, если она на станции есть. Миссии идут первыми — так же и в ряду
 * под сценой; метка без свободной точки остаётся только в ряду.
 */
export function buildSectorMarks(
  missionIds: readonly string[],
  sectionId: string | undefined,
  backdrop?: SpaceBackdrop,
): SectorMark[] {
  const missions = buildSlotMarks(missionIds, BackdropSlot.MISSION, backdrop);
  // Станция без точки раздела (FORGE, RELAY) метки раздела не даёт: его ведёт кнопка панели.
  const hasSection =
    backdrop !== undefined && getSlotPoints(backdrop, BackdropSlot.SECTION).length > 0;
  const sections =
    sectionId !== undefined && hasSection
      ? buildSlotMarks([sectionId], BackdropSlot.SECTION, backdrop)
      : [];
  return [...missions, ...sections];
}

/**
 * Метки одного вида по порядку на точках этого вида: каналы RELAY, фрагменты ECHO, миссии.
 * Метка без свободной точки остаётся только в ряду.
 */
export function buildSlotMarks(
  ids: readonly string[],
  slot: SectorMark['slot'],
  backdrop?: SpaceBackdrop,
): SectorMark[] {
  const anchors = buildSlotAnchors(ids, slot, backdrop);
  return ids.map((id) => {
    const point = anchors.find((anchor) => anchor.id === id)?.point;
    return point ? { id, slot, point } : { id, slot };
  });
}
