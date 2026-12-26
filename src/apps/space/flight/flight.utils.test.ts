import { describe, expect, it } from 'vitest';

import {
  DEEP_SPACE_SCAN_ID,
  MAP_BOUNDS,
  SHIP_MAX_SPEED,
  SHIP_START,
  SHIP_STEP,
} from './flight.constants.ts';
import { FlightDirection, FlightState, ScanTargetKind } from './flight.enums.ts';
import {
  checkShipAtRest,
  getDirectionByKey,
  getFlightState,
  getHeading,
  getNearestSystem,
  getScanEventId,
  getScanTarget,
  getThrust,
  jumpToSystem,
  moveShipByStep,
  nudgeShip,
  stepAutopilot,
  stepShip,
} from './flight.utils.ts';
import type { ShipState } from './flight.types.ts';

const atRest: ShipState = SHIP_START;

function fly(ship: ShipState, directions: FlightDirection[], frames: number): ShipState {
  let state = ship;
  for (let frame = 0; frame < frames; frame += 1) {
    state = stepShip(state, getThrust(directions), 1 / 60);
  }
  return state;
}

describe('getHeading', () => {
  it('points up at zero and turns clockwise', () => {
    expect(getHeading({ x: 0, y: -1 }, 1)).toBe(0);
    expect(getHeading({ x: 1, y: 0 }, 0)).toBeCloseTo(Math.PI / 2);
    expect(getHeading({ x: 0, y: 1 }, 0)).toBeCloseTo(Math.PI);
  });

  it('keeps the previous heading for a zero vector', () => {
    expect(getHeading({ x: 0, y: 0 }, 2)).toBe(2);
  });
});

describe('getThrust', () => {
  it('maps arrows and WASD by key code', () => {
    expect(getDirectionByKey('ArrowLeft')).toBe(FlightDirection.LEFT);
    expect(getDirectionByKey('KeyW')).toBe(FlightDirection.UP);
    expect(getDirectionByKey('KeyQ')).toBeUndefined();
  });

  it('is a unit vector on a diagonal and zero for opposite keys', () => {
    const diagonal = getThrust([FlightDirection.UP, FlightDirection.RIGHT]);
    expect(Math.hypot(diagonal.x, diagonal.y)).toBeCloseTo(1);
    expect(getThrust([FlightDirection.LEFT, FlightDirection.RIGHT])).toEqual({ x: 0, y: 0 });
  });
});

describe('stepShip', () => {
  it('accelerates with thrust, turns to the motion and caps the speed', () => {
    const ship = fly(atRest, [FlightDirection.RIGHT], 240);
    expect(ship.position.x).toBeGreaterThan(atRest.position.x);
    expect(ship.heading).toBeCloseTo(Math.PI / 2);
    expect(Math.hypot(ship.velocity.x, ship.velocity.y)).toBeLessThanOrEqual(SHIP_MAX_SPEED);
  });

  it('coasts with inertia and comes to rest without thrust', () => {
    const moving = fly(atRest, [FlightDirection.UP], 20);
    const coasting = stepShip(moving, { x: 0, y: 0 }, 1 / 60);
    expect(coasting.position.y).toBeLessThan(moving.position.y);
    expect(checkShipAtRest(fly(moving, [], 600))).toBe(true);
  });

  it('brings the ship back from beyond the map edge', () => {
    const outside: ShipState = { ...atRest, position: { x: 1.1, y: 0.5 } };
    const ship = fly(outside, [], 600);
    expect(ship.position.x).toBeLessThanOrEqual(MAP_BOUNDS.max + 0.01);
  });
});

describe('getFlightState', () => {
  const moving: ShipState = { ...SHIP_START, velocity: { x: 0.2, y: 0 } };

  it('prefers the autopilot course, then the arrival, then the motion', () => {
    expect(getFlightState(moving, 'relay', 'forge')).toBe(FlightState.AUTOPILOT);
    expect(getFlightState(SHIP_START, undefined, 'forge')).toBe(FlightState.ARRIVED);
    expect(getFlightState(moving)).toBe(FlightState.MANUAL);
    expect(getFlightState(SHIP_START)).toBe(FlightState.IDLE);
  });
});

describe('manual steps', () => {
  it('moves by a fixed step inside the bounds without inertia', () => {
    const ship = moveShipByStep(atRest, FlightDirection.LEFT);
    expect(ship.position.x).toBeCloseTo(atRest.position.x - SHIP_STEP);
    expect(ship.velocity).toEqual({ x: 0, y: 0 });
    const edge = moveShipByStep({ ...atRest, position: { x: 0.5, y: 0 } }, FlightDirection.UP);
    expect(edge.position.y).toBe(MAP_BOUNDS.min);
  });

  it('nudges the velocity in the direction', () => {
    expect(nudgeShip(atRest, FlightDirection.DOWN).velocity.y).toBeGreaterThan(0);
  });
});

describe('autopilot', () => {
  const target = { x: 0.9, y: 0.55 };

  it('flies straight to the target and stops there', () => {
    const first = stepAutopilot(atRest, target, 0.1);
    expect(first.arrived).toBe(false);
    expect(first.ship.position.y).toBeCloseTo(0.55);
    expect(first.ship.heading).toBeCloseTo(Math.PI / 2);

    const last = stepAutopilot(first.ship, target, 10);
    expect(last).toEqual({
      ship: { position: target, velocity: { x: 0, y: 0 }, heading: first.ship.heading },
      arrived: true,
    });
  });

  it('jumps at once with reduced motion', () => {
    expect(jumpToSystem(atRest, target).position).toEqual(target);
  });
});

describe('getNearestSystem', () => {
  it('picks the closest system and nothing for an empty map', () => {
    const systems = [
      { id: 'far', position: { x: 0.9, y: 0.9 } },
      { id: 'near', position: { x: 0.4, y: 0.5 } },
    ];
    expect(getNearestSystem({ x: 0.5, y: 0.5 }, systems)).toBe('near');
    expect(getNearestSystem({ x: 0.5, y: 0.5 }, [])).toBeUndefined();
  });
});

describe('scanner', () => {
  const systems = [
    { id: 'forge', position: { x: 0.27, y: 0.34 } },
    { id: 'echo', position: { x: 0.98, y: 0.98 } },
  ];

  it('finds a system within the scan radius', () => {
    expect(getScanTarget({ x: 0.3, y: 0.36 }, systems)).toEqual({
      kind: ScanTargetKind.SYSTEM,
      id: 'forge',
    });
  });

  it('reads deep space at the map edge and next to ECHO', () => {
    expect(getScanTarget({ x: 0.5, y: 0.02 }, systems).kind).toBe(ScanTargetKind.DEEP_SPACE);
    expect(getScanTarget({ x: 0.93, y: 0.93 }, systems).kind).toBe(ScanTargetKind.DEEP_SPACE);
  });

  it('finds nothing in open space', () => {
    expect(getScanTarget({ x: 0.5, y: 0.55 }, systems).kind).toBe(ScanTargetKind.NONE);
  });

  it('maps findings to scan event ids', () => {
    expect(getScanEventId({ kind: ScanTargetKind.SYSTEM, id: 'forge' })).toBe('forge');
    expect(getScanEventId({ kind: ScanTargetKind.DEEP_SPACE })).toBe(DEEP_SPACE_SCAN_ID);
    expect(getScanEventId({ kind: ScanTargetKind.NONE })).toBeUndefined();
  });
});
