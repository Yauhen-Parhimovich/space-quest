import { describe, expect, it } from 'vitest';

import { findBackdrop, SPACE_BACKDROPS } from '@modules/space-assets';

import { MISSION_LAB_ROOM, MISSION_ROOMS } from './mission.constants.ts';
import { getMissionRoom } from './mission.utils.ts';
import type { CoreFrame, MissionRoom } from './mission.types.ts';

const rooms: MissionRoom[] = [
  MISSION_LAB_ROOM,
  ...Object.values(MISSION_ROOMS).filter((room) => room !== undefined),
];

/** Рамка внутри кадра и не вывернута. */
function checkFrame(frame: CoreFrame): boolean {
  return (
    frame.from.u >= 0 &&
    frame.from.v >= 0 &&
    frame.to.u <= 1 &&
    frame.to.v <= 1 &&
    frame.from.u < frame.to.u &&
    frame.from.v < frame.to.v
  );
}

describe('getMissionRoom', () => {
  it('falls back to the shared lab for a case without its own room', () => {
    expect(getMissionRoom('X-99')).toBe(MISSION_LAB_ROOM);
  });

  it('gives a case its own room when it has one', () => {
    for (const [caseId, room] of Object.entries(MISSION_ROOMS)) {
      expect(getMissionRoom(caseId)).toBe(room);
    }
  });
});

describe('mission rooms', () => {
  it.each(rooms)('$backdrop has a backdrop with layer points and a frame inside it', (room) => {
    expect(findBackdrop(SPACE_BACKDROPS, room.backdrop)).toBeDefined();
    expect(checkFrame(room.core)).toBe(true);
    expect(room.glass === undefined || checkFrame(room.glass)).toBe(true);
  });

  it.each(rooms)('$backdrop keeps the core left of the layer panel', (room) => {
    expect(room.core.to.u).toBeLessThanOrEqual(0.66);
  });
});
