import { describe, expect, it } from 'vitest';

import { BackdropSlot } from '@modules/renderer-three';
import type { SpaceBackdrop } from '@modules/renderer-three';

import { buildStationLightSpots } from './station.utils.ts';

const asterion: SpaceBackdrop = {
  id: 'asterion-test',
  size: { width: 100, height: 100 },
  crop: { x: 0, y: 0, width: 1, height: 1 },
  tone: '#000000',
  points: [
    { u: 0.6, v: 0.6, slot: BackdropSlot.BAY },
    { u: 0.2, v: 0.5, slot: BackdropSlot.BAY },
    { u: 0.5, v: 0.3, slot: BackdropSlot.BAY },
    { u: 0.2, v: 0.3, slot: BackdropSlot.BAY },
    { u: 0.9, v: 0.5, slot: BackdropSlot.BAY },
  ],
};

describe('buildStationLightSpots', () => {
  it('puts the beacon on the first free point and bay lights after it', () => {
    expect(buildStationLightSpots({ bays: ['#111111'], beacon: '#222222' }, 2, asterion)).toEqual([
      { id: 'beacon', point: { u: 0.5, v: 0.3 }, color: '#222222', beacon: true },
      { id: 'bay-0', point: { u: 0.2, v: 0.3 }, color: '#111111', beacon: false },
    ]);
  });

  it('keeps bay lights in place while the beacon is dark', () => {
    expect(buildStationLightSpots({ bays: ['#111111', '#333333'] }, 2, asterion)).toEqual([
      { id: 'bay-0', point: { u: 0.2, v: 0.3 }, color: '#111111', beacon: false },
      { id: 'bay-1', point: { u: 0.9, v: 0.5 }, color: '#333333', beacon: false },
    ]);
  });

  it('drops lights without a free point and without a backdrop', () => {
    expect(buildStationLightSpots({ bays: ['#1', '#2', '#3'] }, 2, asterion)).toHaveLength(2);
    expect(buildStationLightSpots({ bays: ['#111111'], beacon: '#222222' }, 2)).toEqual([]);
  });
});
