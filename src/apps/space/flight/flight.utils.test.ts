import { describe, expect, it } from 'vitest';

import {
  DEEP_SPACE_SCAN_ID,
  MAP_BOUNDS,
  SHIP_MAX_SPEED,
  SHIP_START,
  SHIP_STEP,
  SHIP_TURN_STEP,
} from './flight.constants.ts';
import { FlightControl, FlightState, ScanTargetKind } from './flight.enums.ts';
import {
  checkShipAtRest,
  getControlByKey,
  getDockTarget,
  getFlightState,
  getHeading,
  getNearestSystem,
  getPilotInput,
  getScanEventId,
  getScanTarget,
  jumpToSystem,
  moveShipByStep,
  nudgeShip,
  stepAutopilot,
  stepShip,
} from './flight.utils.ts';
import type { ShipState } from './flight.types.ts';

const atRest: ShipState = SHIP_START;

function fly(ship: ShipState, controls: FlightControl[], frames: number): ShipState {
  let state = ship;
  for (let frame = 0; frame < frames; frame += 1) {
    state = stepShip(state, getPilotInput(controls), 1 / 60);
  }
  return state;
}

function getSpeed(ship: ShipState): number {
  return Math.hypot(ship.velocity.x, ship.velocity.y);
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

describe('getPilotInput', () => {
  it('maps arrows and WASD by key code', () => {
    expect(getControlByKey('ArrowLeft')).toBe(FlightControl.LEFT);
    expect(getControlByKey('KeyW')).toBe(FlightControl.THRUST);
    expect(getControlByKey('KeyS')).toBe(FlightControl.BRAKE);
    expect(getControlByKey('KeyQ')).toBeUndefined();
  });

  it('turns right as plus, left as minus and cancels opposite turns', () => {
    expect(getPilotInput([FlightControl.RIGHT, FlightControl.THRUST])).toEqual({
      turn: 1,
      thrust: true,
      brake: false,
    });
    expect(getPilotInput([FlightControl.LEFT]).turn).toBe(-1);
    expect(getPilotInput([FlightControl.LEFT, FlightControl.RIGHT]).turn).toBe(0);
  });
});

describe('stepShip', () => {
  it('thrusts along the nose and caps the speed', () => {
    const ship = fly(atRest, [FlightControl.THRUST], 300);
    expect(ship.position.y).toBeLessThan(atRest.position.y);
    expect(ship.position.x).toBeCloseTo(atRest.position.x);
    expect(ship.heading).toBeCloseTo(0);
    expect(getSpeed(ship)).toBeCloseTo(SHIP_MAX_SPEED);
  });

  it('turns the nose and keeps the velocity along it', () => {
    const ship = fly(atRest, [FlightControl.RIGHT, FlightControl.THRUST], 30);
    expect(ship.heading).toBeGreaterThan(0);
    expect(ship.velocity.x).toBeGreaterThan(0);
    expect(getHeading(ship.velocity, 0)).toBeCloseTo(ship.heading);
    expect(fly(atRest, [FlightControl.LEFT], 30).heading).toBeLessThan(0);
  });

  it('turns slower at rest than in motion', () => {
    const moving = fly(atRest, [FlightControl.THRUST], 120);
    const turnAtRest = fly(atRest, [FlightControl.RIGHT], 10).heading;
    const turnInMotion = fly(moving, [FlightControl.RIGHT, FlightControl.THRUST], 10).heading;
    expect(turnInMotion).toBeGreaterThan(turnAtRest);
  });

  it('coasts with inertia, brakes harder than it drifts and comes to rest', () => {
    const moving = fly(atRest, [FlightControl.THRUST], 60);
    const coasting = fly(moving, [], 30);
    const braking = fly(moving, [FlightControl.BRAKE], 30);
    expect(coasting.position.y).toBeLessThan(moving.position.y);
    expect(getSpeed(braking)).toBeLessThan(getSpeed(coasting));
    expect(checkShipAtRest(fly(moving, [], 600))).toBe(true);
    expect(checkShipAtRest(fly(moving, [FlightControl.BRAKE], 120))).toBe(true);
  });

  it('keeps the ship inside the map', () => {
    const ship = fly({ ...atRest, position: { x: 0.5, y: 0.05 } }, [FlightControl.THRUST], 600);
    expect(ship.position.y).toBe(MAP_BOUNDS.min);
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
  it('turns by 15 degrees in place without inertia', () => {
    const ship = moveShipByStep(atRest, FlightControl.RIGHT);
    expect(ship.heading).toBeCloseTo(SHIP_TURN_STEP);
    expect(ship.position).toEqual(atRest.position);
    expect(ship.velocity).toEqual({ x: 0, y: 0 });
    expect(moveShipByStep(atRest, FlightControl.LEFT).heading).toBeCloseTo(-SHIP_TURN_STEP);
  });

  it('steps forward along the nose, back on brake, inside the bounds', () => {
    const facingRight = { ...atRest, heading: Math.PI / 2 };
    expect(moveShipByStep(facingRight, FlightControl.THRUST).position.x).toBeCloseTo(
      atRest.position.x + SHIP_STEP,
    );
    expect(moveShipByStep(facingRight, FlightControl.BRAKE).position.x).toBeCloseTo(
      atRest.position.x - SHIP_STEP,
    );
    const edge = moveShipByStep({ ...atRest, position: { x: 0.5, y: 0 } }, FlightControl.THRUST);
    expect(edge.position.y).toBe(MAP_BOUNDS.min);
  });

  it('nudges the speed along the nose and turns by a step', () => {
    const pushed = nudgeShip(atRest, FlightControl.THRUST);
    expect(pushed.velocity.y).toBeLessThan(0);
    expect(getSpeed(nudgeShip(pushed, FlightControl.BRAKE))).toBeCloseTo(0);
    expect(getSpeed(nudgeShip(atRest, FlightControl.BRAKE))).toBe(0);
    const turned = nudgeShip(pushed, FlightControl.RIGHT);
    expect(turned.heading).toBeCloseTo(SHIP_TURN_STEP);
    expect(getSpeed(turned)).toBeCloseTo(getSpeed(pushed));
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

describe('getDockTarget', () => {
  const systems = [
    { id: 'forge', position: { x: 0.27, y: 0.34 } },
    { id: 'relay', position: { x: 0.6, y: 0.6 } },
  ];

  it('docks with the nearest system within the dock radius only', () => {
    expect(getDockTarget({ x: 0.3, y: 0.36 }, systems)).toBe('forge');
    expect(getDockTarget({ x: 0.6, y: 0.6 }, systems)).toBe('relay');
    expect(getDockTarget({ x: 0.45, y: 0.45 }, systems)).toBeUndefined();
    expect(getDockTarget({ x: 0.5, y: 0.5 }, [])).toBeUndefined();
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
