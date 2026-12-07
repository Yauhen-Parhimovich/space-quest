import { describe, expect, it } from 'vitest';

import { BackdropSlot } from '@modules/renderer-three';
import type { SpaceBackdrop } from '@modules/renderer-three';

import { buildSectorMarks, buildSlotMarks } from './sector.utils.ts';

const station: SpaceBackdrop = {
  id: 'station-test',
  size: { width: 100, height: 100 },
  crop: { x: 0, y: 0, width: 1, height: 1 },
  tone: '#000000',
  points: [
    { u: 0.1, v: 0.1, slot: BackdropSlot.MISSION },
    { u: 0.2, v: 0.2, slot: BackdropSlot.SECTION },
    { u: 0.3, v: 0.3, slot: BackdropSlot.MISSION },
  ],
};

const forge: SpaceBackdrop = {
  ...station,
  points: [{ u: 0.5, v: 0.5, slot: BackdropSlot.MISSION }],
};

describe('buildSectorMarks', () => {
  it('puts missions on mission points in order and the section on its point', () => {
    expect(buildSectorMarks(['G-01', 'G-02'], 'expertise', station)).toEqual([
      { id: 'G-01', slot: BackdropSlot.MISSION, point: { u: 0.1, v: 0.1 } },
      { id: 'G-02', slot: BackdropSlot.MISSION, point: { u: 0.3, v: 0.3 } },
      { id: 'expertise', slot: BackdropSlot.SECTION, point: { u: 0.2, v: 0.2 } },
    ]);
  });

  it('keeps a mission without a free point for the row only', () => {
    expect(buildSectorMarks(['G-01', 'G-02'], undefined, forge)).toEqual([
      { id: 'G-01', slot: BackdropSlot.MISSION, point: { u: 0.5, v: 0.5 } },
      { id: 'G-02', slot: BackdropSlot.MISSION },
    ]);
  });

  it('skips the section on a station without a section point', () => {
    expect(buildSectorMarks([], 'projects', forge)).toEqual([]);
    expect(buildSectorMarks(['G-01'], 'about')).toEqual([
      { id: 'G-01', slot: BackdropSlot.MISSION },
    ]);
  });
});

describe('buildSlotMarks', () => {
  it('puts channels on channel points in order and keeps the extra one only in the row', () => {
    const relay: SpaceBackdrop = {
      ...station,
      points: [
        { u: 0.1, v: 0.1, slot: BackdropSlot.CHANNEL },
        { u: 0.2, v: 0.2, slot: BackdropSlot.MISSION },
      ],
    };
    expect(buildSlotMarks(['email', 'resume'], BackdropSlot.CHANNEL, relay)).toEqual([
      { id: 'email', slot: BackdropSlot.CHANNEL, point: { u: 0.1, v: 0.1 } },
      { id: 'resume', slot: BackdropSlot.CHANNEL },
    ]);
  });
});
