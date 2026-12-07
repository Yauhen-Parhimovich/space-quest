import { describe, expect, it } from 'vitest';

import { BackdropSlot } from '@modules/renderer-three';
import type { Sector } from '@modules/content';
import type { SpaceBackdrop } from '@modules/renderer-three';

import { buildArcPath, buildGalaxyAnchors, getLabelOffset } from './galaxy.utils.ts';

const backdrop: SpaceBackdrop = {
  id: 'galaxy',
  size: { width: 100, height: 100 },
  crop: { x: 0, y: 0, width: 1, height: 1 },
  tone: '#000000',
  points: [
    { u: 0.2, v: 0.3, slot: BackdropSlot.STATION },
    { u: 0.5, v: 0.5, slot: BackdropSlot.MISSION },
    { u: 0.8, v: 0.6, slot: BackdropSlot.STATION },
  ],
};

function createSector(id: Sector['id']): Sector {
  return { id, name: id.toUpperCase(), topic: 'Topic', summary: 'Summary' };
}

describe('galaxy anchors', () => {
  it('gives systems the station points in content order and skips those without a point', () => {
    const sectors = [createSector('forge'), createSector('helix'), createSector('echo')];
    expect(buildGalaxyAnchors(sectors, backdrop)).toEqual([
      { id: 'forge', point: { u: 0.2, v: 0.3 } },
      { id: 'helix', point: { u: 0.8, v: 0.6 } },
    ]);
    expect(buildGalaxyAnchors(sectors)).toEqual([]);
  });

  it('places station labels by the mockup offsets', () => {
    expect(getLabelOffset('echo')).toEqual({ x: 37, y: 0 });
    expect(getLabelOffset('unknown')).toEqual({ x: 48, y: -80 });
  });
});

describe('flight arc', () => {
  it('raises the curve above the middle by a third of its length', () => {
    expect(buildArcPath({ x: 0, y: 100 }, { x: 300, y: 500 })).toBe('M 0 100 Q 150 -66.7 300 500');
  });
});
