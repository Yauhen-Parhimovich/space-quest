import { describe, expect, it } from 'vitest';

import {
  DUST_COUNT,
  DUST_STREAK,
  FIELD_FAR,
  FIELD_NEAR,
  ROCK_COUNT,
  SHIP_ROLL_LIMIT,
  SHIP_ROLL_PER_TURN,
  STAR_STRETCH,
} from './chase.constants.ts';
import {
  buildChaseSystems,
  createField,
  createRandom,
  easeTowards,
  getAngleDelta,
  getChaseLayout,
  getDustStreak,
  getShipForward,
  getShipLean,
  getSkyOffset,
  getStationViews,
  moveField,
  widenLayout,
} from './chase.utils.ts';
import type { ShipState } from '../flight';

const systems = buildChaseSystems(
  [
    { id: 'forge', position: { x: 0.5, y: 0.2 } },
    { id: 'relay', position: { x: 0.9, y: 0.55 } },
    { id: 'echo', position: { x: 0.5, y: 0.9 } },
  ],
  (id) => id.toUpperCase(),
);

/** Корабль в центре карты носом вверх. */
const ship: ShipState = { position: { x: 0.5, y: 0.55 }, velocity: { x: 0, y: 0 }, heading: 0 };

describe('chase utils', () => {
  it('repeats the same field for the same seed', () => {
    const first = createField(createRandom(7), false);
    const second = createField(createRandom(7), false);
    expect(second).toEqual(first);
    expect(first.rocks).toHaveLength(ROCK_COUNT);
    expect(first.dust).toHaveLength(DUST_COUNT);
    expect(createField(createRandom(7), true).rocks).toHaveLength(ROCK_COUNT / 2);
  });

  it('flies the field towards the camera and respawns passed items deep ahead', () => {
    const random = createRandom(1);
    const [item] = moveField(
      [{ x: 0, y: 0, z: 5, size: 1, sprite: 0, rotation: 0, spin: 1 }],
      random,
      2,
      0,
      1,
    );
    expect(item).toMatchObject({ z: 3, rotation: 1 });
    const [passed] = moveField(
      [{ x: 0, y: 0, z: FIELD_NEAR + 0.01, size: 1, sprite: 0, rotation: 0, spin: 0 }],
      random,
      2,
      0,
      1,
    );
    expect(passed?.z).toBeGreaterThan(5);
    expect(passed?.z).toBeLessThan(FIELD_FAR);
  });

  it('wraps angles and eases values', () => {
    expect(getAngleDelta(0.1, Math.PI * 2 - 0.1)).toBeCloseTo(0.2);
    expect(getAngleDelta(-3, 3)).toBeCloseTo(Math.PI * 2 - 6);
    expect(easeTowards(0, 1, 2, 0)).toBe(0);
    expect(easeTowards(0, 1, 100, 1)).toBeCloseTo(1);
  });

  it('turns the sky panorama a full width per revolution', () => {
    expect(getSkyOffset(0, 1000)).toBe(0);
    expect(getSkyOffset(Math.PI, 1000)).toBeCloseTo(500);
    expect(getSkyOffset(-Math.PI / 2, 1000)).toBeCloseTo(750);
  });

  it('puts the ship above the HUD in landscape and upper-left in portrait, vanishing above the nose', () => {
    const wide = getChaseLayout(1440, 900);
    expect(wide.shipX + wide.shipWidth / 2).toBeLessThan(720);
    expect(wide.shipY + wide.shipHeight).toBeLessThan(700);
    expect(wide.vanish.x).toBeGreaterThan(wide.shipX + wide.shipWidth * 0.9);
    expect(wide.vanish.y).toBeLessThan(wide.shipY + wide.shipHeight * 0.2);
    const tall = getChaseLayout(390, 844);
    expect(tall.shipWidth).toBeGreaterThan(250);
    expect(tall.shipY + tall.shipHeight).toBeLessThan(500);
    expect(tall.vanish.x).toBeLessThan(390);
    const forward = getShipForward();
    expect(Math.hypot(forward.x, forward.y)).toBeCloseTo(1);
    expect(forward.x).toBeGreaterThan(0);
    expect(forward.y).toBeLessThan(0);
  });

  it('rolls and slides the ship into a turn within limits', () => {
    expect(getShipLean(0, 1440)).toEqual({ roll: 0, slide: 0 });
    const right = getShipLean(1, 1440);
    expect(right.roll).toBe(SHIP_ROLL_PER_TURN);
    expect(right.slide).toBeGreaterThan(0);
    const hard = getShipLean(-10, 1440);
    expect(hard.roll).toBe(-SHIP_ROLL_LIMIT);
    expect(hard.slide).toBeCloseTo(getShipLean(-3, 1440).slide);
  });

  it('shows only stations ahead, far ones first, near ones bigger', () => {
    const layout = getChaseLayout(1440, 900);
    const views = getStationViews(ship, systems, layout, 900);
    // ECHO позади корабля, RELAY за пределами конуса справа.
    expect(views.map((view) => view.id)).toEqual(['forge']);
    const turned = getStationViews({ ...ship, heading: Math.PI / 2 }, systems, layout, 900);
    expect(turned.map((view) => view.id)).toEqual(['relay']);
    expect(turned[0]?.x).toBeGreaterThan(layout.vanish.x - 1);

    const closer = getStationViews({ ...ship, position: { x: 0.5, y: 0.3 } }, systems, layout, 900);
    expect(closer[0]?.size).toBeGreaterThan(views[0]?.size ?? Infinity);
    expect(closer[0]?.name).toBe('FORGE');
  });

  it('puts a station right on course when the ship is at it', () => {
    const layout = getChaseLayout(1440, 900);
    const [view] = getStationViews(
      { ...ship, position: { x: 0.52, y: 0.21 } },
      systems,
      layout,
      900,
    );
    expect(view?.id).toBe('forge');
    expect(Math.abs((view?.x ?? 0) - layout.vanish.x)).toBeLessThan(layout.focal * 0.4);
  });
});

describe('widenLayout', () => {
  it('shortens the focal length for a wider field of view only', () => {
    const layout = getChaseLayout(1440, 900);
    expect(widenLayout(layout, 1)).toEqual(layout);
    const wide = widenLayout(layout, 1.2);
    expect(wide.focal).toBeCloseTo(layout.focal / 1.2);
    expect(wide.vanish).toEqual(layout.vanish);
    expect(wide.shipWidth).toBe(layout.shipWidth);
  });
});

describe('getDustStreak', () => {
  it('stretches stars into lines on top of the speed streaks', () => {
    expect(getDustStreak(0.5, 0, true)).toBe(0.5 * DUST_STREAK);
    expect(getDustStreak(1, 1, true)).toBe(DUST_STREAK + STAR_STRETCH);
    expect(getDustStreak(1, 1, false)).toBe(0);
  });
});
