import { describe, expect, it } from 'vitest';

import { findAsset, findBackdrop, SPACE_ASSETS, SPACE_BACKDROPS } from '@modules/space-assets';

import { getMissionRoom } from '../mission.utils.ts';
import { MISSION_HOLOGRAMS } from './hologram.constants.ts';
import { HologramMount } from './hologram.enums.ts';
import {
  findCaseHologram,
  getHologramFrame,
  getHologramLayout,
  toRoomPoint,
} from './hologram.utils.ts';
import type { CaseHologram } from './hologram.types.ts';

const square: CaseHologram = {
  asset: 'hologram-g-01',
  size: { width: 500, height: 1000 },
  anchor: { u: 0.5, v: 1 },
  base: { u: 0.5, v: 0.8 },
  height: 0.5,
  tone: '#ffffff',
  nodes: {},
};

const holograms = Object.entries(MISSION_HOLOGRAMS).flatMap(([id, hologram]) =>
  hologram ? [{ id, hologram }] : [],
);

describe('getHologramFrame', () => {
  it('stands the anchor on the base point and keeps the picture proportions', () => {
    // Комната 2:1: голограмма в половину её высоты (500 px) и 1:2 — 250 px, то есть 1/8 ширины.
    const frame = getHologramFrame(square, { width: 2000, height: 1000 });

    expect(frame.from.u).toBeCloseTo(0.4375);
    expect(frame.to.u).toBeCloseTo(0.5625);
    expect(frame.from.v).toBeCloseTo(0.3);
    expect(frame.to.v).toBeCloseTo(0.8);
    expect(toRoomPoint(frame, square.anchor)).toEqual(square.base);
  });
});

describe('getHologramLayout', () => {
  it('puts the cone between the base point and the lower part of the picture', () => {
    const layout = getHologramLayout({ x: 100, y: 0 }, { x: 200, y: 200 }, { x: 150, y: 190 });

    expect(layout.body).toEqual({ left: 100, top: 0, width: 100, height: 200 });
    const cone = layout.cone ?? { left: 0, top: 0, width: 0, height: 0 };

    expect(layout.cone).toBeDefined();
    expect(cone.top).toBeCloseTo(76);
    expect(cone.top + cone.height).toBeCloseTo(190);
    expect(cone.left + cone.width / 2).toBeCloseTo(150);
    expect(layout.pool.left + layout.pool.width / 2).toBeCloseTo(150);
    expect(layout.pool.top + layout.pool.height / 2).toBeCloseTo(190);
  });

  it('gives a framed hologram no cone and a wide glow around its centre', () => {
    const from = { x: 100, y: 0 };
    const layout = getHologramLayout(
      from,
      { x: 200, y: 200 },
      { x: 150, y: 100 },
      HologramMount.FRAME,
    );

    expect(layout.cone).toBeUndefined();
    expect(layout.pool.width).toBeCloseTo(140);
    expect(layout.pool.left + layout.pool.width / 2).toBeCloseTo(150);
    expect(layout.pool.top + layout.pool.height / 2).toBeCloseTo(100);
  });

  it('gives a crystal the projector cone from its seat', () => {
    const from = { x: 100, y: 0 };
    const to = { x: 200, y: 200 };
    const base = { x: 150, y: 150 };

    expect(getHologramLayout(from, to, base, HologramMount.CRYSTAL)).toEqual(
      getHologramLayout(from, to, base),
    );
  });
});

describe('mission holograms registry', () => {
  it('gives every case of the board its own hologram', () => {
    expect(holograms.map(({ id }) => id).toSorted()).toEqual([
      'G-01',
      'G-02',
      'G-03',
      'G-04',
      'G-05',
      'G-06',
      'H-01',
      'H-02',
      'H-03',
      'H-04',
    ]);
  });

  it('returns nothing for a case without a hologram', () => {
    expect(findCaseHologram('X-99')).toBeUndefined();
  });

  it.each(holograms)('$id has a registered picture and fits its own room', ({ id, hologram }) => {
    const backdrop = findBackdrop(SPACE_BACKDROPS, getMissionRoom(id).backdrop);
    const frame = getHologramFrame(hologram, backdrop?.size ?? { width: 1, height: 1 });

    expect(findAsset(SPACE_ASSETS, hologram.asset)).toBeDefined();
    expect(backdrop).toBeDefined();
    expect(frame.from.u).toBeGreaterThan(0);
    expect(frame.from.v).toBeGreaterThan(0);
    expect(frame.to.u).toBeLessThan(1);
    expect(frame.to.v).toBeLessThan(1);
  });

  it.each(holograms)(
    '$id puts the three study layers on nodes inside the picture',
    ({ hologram }) => {
      const nodes = Object.values(hologram.nodes);

      expect(nodes).toHaveLength(3);
      for (const node of nodes) {
        expect(node.at.u).toBeGreaterThan(0);
        expect(node.at.u).toBeLessThan(1);
        expect(node.at.v).toBeGreaterThan(0);
        expect(node.at.v).toBeLessThan(1);
      }
    },
  );
});
