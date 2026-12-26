import { describe, expect, it } from 'vitest';

import { SHIP_MAX_SPEED } from '../flight';
import {
  CINEMATIC_ARRIVAL_GAP,
  CINEMATIC_ARRIVAL_SPEED,
  CINEMATIC_DURATIONS,
  CINEMATIC_FOV_WIDEN,
  CINEMATIC_LITE_BOOST,
  CINEMATIC_MAP_START_ANGLE,
  CINEMATIC_PHASES,
  CINEMATIC_STATION_START_ANGLE,
} from './cinematic.constants.ts';
import { CinematicPhase } from './cinematic.enums.ts';
import {
  buildCinematicFlight,
  buildTimeline,
  getCinematicFrame,
  getFieldOfView,
  getPhaseAt,
  getSpeedAt,
  getStarStretch,
  getTimelineDuration,
  toCinematicWorld,
} from './cinematic.utils.ts';
import type { FlightVector } from '../flight';
import type { CinematicFlight, CinematicRoute } from './cinematic.types.ts';

/** Пропорции карты галактики и две станции на ней (как в прототипе: FORGE → ECHO). */
const aspect = 2459 / 1384;
const forge = { x: 0.264, y: 0.327 };
const echo = { x: 0.694, y: 0.725 };
const full = { short: false, lite: false };

function buildRoute(overrides: Partial<CinematicRoute> = {}): CinematicRoute {
  return { origin: forge, target: echo, aspect, fromStation: false, options: full, ...overrides };
}

function getDistance(from: FlightVector, to: FlightVector): number {
  return Math.hypot(to.x - from.x, to.y - from.y);
}

function getAngleGap(first: number, second: number): number {
  return Math.abs(Math.atan2(Math.sin(first - second), Math.cos(first - second)));
}

/** Прогон ролика кадрами `seconds` (последний кадр — ровно конец): итоговое положение корабля. */
function playFlight(flight: CinematicFlight, frames: Iterable<number>): FlightVector {
  let time = 0;
  let position = getCinematicFrame(flight, 0).ship.position;
  for (const seconds of frames) {
    time = Math.min(time + seconds, flight.duration);
    position = getCinematicFrame(flight, time).ship.position;
  }
  return position;
}

function getFrames(seconds: number, duration: number): number[] {
  return Array.from({ length: Math.ceil(duration / seconds) }, () => seconds);
}

describe('buildTimeline', () => {
  it('lists the storyboard phases in order with the prototype durations', () => {
    const timeline = buildTimeline(full);
    expect(timeline.map((step) => step.phase)).toEqual(CINEMATIC_PHASES);
    expect(timeline.map((step) => step.duration)).toEqual(
      CINEMATIC_PHASES.map((phase) => CINEMATIC_DURATIONS[phase]),
    );
    expect(getTimelineDuration(timeline)).toBeCloseTo(5.35);
  });

  it('makes a repeat flight shorter', () => {
    const short = getTimelineDuration(buildTimeline({ short: true, lite: false }));
    expect(short).toBeLessThan(getTimelineDuration(buildTimeline(full)) / 1.5);
  });

  it('caps the boost in 2D and Lite, also for a repeat flight', () => {
    for (const short of [false, true]) {
      const boost = buildTimeline({ short, lite: true }).find(
        (step) => step.phase === CinematicPhase.BOOST,
      );
      expect(boost?.duration).toBeLessThanOrEqual(CINEMATIC_LITE_BOOST);
    }
  });
});

describe('getPhaseAt', () => {
  const timeline = buildTimeline(full);
  const departEnd = CINEMATIC_DURATIONS[CinematicPhase.DEPART];

  it('finds the phase and its progress by time', () => {
    expect(getPhaseAt(timeline, 0)).toEqual({
      phase: CinematicPhase.DEPART,
      progress: 0,
      start: 0,
    });
    expect(getPhaseAt(timeline, departEnd / 2).progress).toBeCloseTo(0.5);
    expect(getPhaseAt(timeline, departEnd)).toEqual({
      phase: CinematicPhase.HANDOFF,
      progress: 0,
      start: departEnd,
    });
    const turnStart = departEnd + CINEMATIC_DURATIONS[CinematicPhase.HANDOFF];
    const turn = getPhaseAt(timeline, turnStart + 0.25);
    expect(turn.phase).toBe(CinematicPhase.TURN);
    expect(turn.progress).toBeCloseTo(0.25 / CINEMATIC_DURATIONS[CinematicPhase.TURN]);
  });

  it('clamps time before the start and after the end', () => {
    expect(getPhaseAt(timeline, -1)).toMatchObject({ phase: CinematicPhase.DEPART, progress: 0 });
    expect(getPhaseAt(timeline, 99)).toMatchObject({ phase: CinematicPhase.ARRIVE, progress: 1 });
  });
});

describe('getSpeedAt', () => {
  const timeline = buildTimeline(full);
  const duration = getTimelineDuration(timeline);

  it('stands still until the turn, peaks in the boost and drifts in on arrival', () => {
    expect(getSpeedAt(timeline, 0.3)).toBe(0);
    expect(getSpeedAt(timeline, 1)).toBe(0);
    const samples = Array.from({ length: 200 }, (_, index) =>
      getSpeedAt(timeline, (duration * index) / 199),
    );
    expect(Math.max(...samples)).toBeCloseTo(1);
    expect(getSpeedAt(timeline, duration)).toBe(CINEMATIC_ARRIVAL_SPEED);
  });
});

describe('field of view and star stretch', () => {
  it('widen with speed and stay neutral at rest', () => {
    expect(getFieldOfView(0)).toBe(1);
    expect(getFieldOfView(1)).toBeCloseTo(1 + CINEMATIC_FOV_WIDEN);
    expect(getStarStretch(0)).toBe(0);
    expect(getStarStretch(0.3)).toBe(0);
    expect(getStarStretch(1)).toBe(1);
  });

  it('keeps stars as points in 2D and Lite', () => {
    const flight = buildCinematicFlight(buildRoute({ options: { short: false, lite: true } }));
    const frames = Array.from({ length: 50 }, (_, index) =>
      getCinematicFrame(flight, (flight.duration * index) / 49),
    );
    expect(frames.every((frame) => frame.stretch === 0)).toBe(true);
    expect(Math.max(...frames.map((frame) => frame.fieldOfView))).toBeGreaterThan(1);
  });
});

describe('buildCinematicFlight', () => {
  it('flies along the direction seen on the galaxy map', () => {
    const flight = buildCinematicFlight(buildRoute());
    // На карте шириной `aspect` экранное направление — (dx·aspect, dy).
    const screen = { x: (echo.x - forge.x) * aspect, y: echo.y - forge.y };
    const nose = { x: Math.sin(flight.course), y: -Math.cos(flight.course) };
    expect(nose.x * screen.y - nose.y * screen.x).toBeCloseTo(0);
    expect(nose.x * screen.x + nose.y * screen.y).toBeGreaterThan(0);
  });

  it('starts off course and turns onto it during the turn phase', () => {
    const fromMap = buildCinematicFlight(buildRoute());
    expect(getAngleGap(fromMap.startHeading, fromMap.course)).toBeCloseTo(
      CINEMATIC_MAP_START_ANGLE,
    );
    const fromStation = buildCinematicFlight(buildRoute({ fromStation: true }));
    expect(getAngleGap(fromStation.startHeading, fromStation.course)).toBeCloseTo(
      CINEMATIC_STATION_START_ANGLE,
    );
    expect(getCinematicFrame(fromMap, 0.8).ship.heading).toBe(fromMap.startHeading);
    expect(getCinematicFrame(fromMap, 3).ship.heading).toBeCloseTo(fromMap.course);
  });
});

describe('getCinematicFrame', () => {
  const flight = buildCinematicFlight(buildRoute());
  const target = toCinematicWorld(echo, aspect);

  it('ends in front of the target at any frame rate', () => {
    for (const seconds of [1 / 24, 1 / 60, 1 / 144, 0.05]) {
      const end = playFlight(flight, getFrames(seconds, flight.duration));
      expect(getDistance(end, target)).toBeCloseTo(CINEMATIC_ARRIVAL_GAP, 6);
    }
    const uneven = playFlight(flight, [0.5, 0.016, 1.3, 0.2, 0.004, 9]);
    expect(getDistance(uneven, target)).toBeCloseTo(CINEMATIC_ARRIVAL_GAP, 6);
  });

  it('only gets closer to the target over time', () => {
    let previous = Number.POSITIVE_INFINITY;
    for (let index = 0; index <= 300; index += 1) {
      const frame = getCinematicFrame(flight, (flight.duration * index) / 300);
      const distance = getDistance(frame.ship.position, target);
      expect(distance).toBeLessThanOrEqual(previous + 1e-12);
      previous = distance;
    }
  });

  it('lands the skipped flight on the last frame', () => {
    const skipped = getCinematicFrame(flight, flight.duration + 10);
    expect(skipped).toEqual(getCinematicFrame(flight, flight.duration));
    expect(skipped.phase).toBe(CinematicPhase.ARRIVE);
    expect(skipped.ship.heading).toBeCloseTo(flight.course);
  });

  it('feeds the chase view a ship speed along the nose', () => {
    const time = 3.2;
    const frame = getCinematicFrame(flight, time);
    const { velocity, heading } = frame.ship;
    expect(Math.hypot(velocity.x, velocity.y)).toBeCloseTo(frame.speed * SHIP_MAX_SPEED);
    expect(Math.atan2(velocity.x, -velocity.y)).toBeCloseTo(heading);
    expect(getCinematicFrame(flight, 0.2).ship.velocity).toEqual({ x: 0, y: 0 });
  });

  it('stays put when the target is closer than the stop gap', () => {
    const near = buildCinematicFlight(buildRoute({ target: { x: forge.x + 0.01, y: forge.y } }));
    expect(getCinematicFrame(near, near.duration).ship.position).toEqual(
      toCinematicWorld(forge, aspect),
    );
  });
});
