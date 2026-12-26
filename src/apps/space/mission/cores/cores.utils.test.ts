import { describe, expect, it } from 'vitest';

import { buildClientPathCore, getJourney, getRoute } from './clientPath.utils.ts';
import { getLiftY } from './generations.utils.ts';
import { getSpiralPoint } from './iterationSpiral.utils.ts';
import { buildMetadataInterpreterCore, getToken } from './metadataInterpreter.utils.ts';
import { checkMigrated, getFrontY } from './migrationFront.utils.ts';
import { getDtoEdge } from './modelGateway.utils.ts';
import { getReviewMark } from './reuseNetwork.utils.ts';
import { getFill, getScreensLeft } from './screenTimeClock.utils.ts';
import { buildSingleSourceCore, checkOutage } from './singleSource.utils.ts';
import type { CoreShape } from '../mission.types.ts';

function findShape(shapes: CoreShape[], id: string): CoreShape | undefined {
  return shapes.find((shape) => shape.id === id);
}

describe('mission cores', () => {
  it('G-01: the DTO shape sways while its zigzag stays', () => {
    const still = getDtoEdge(0);
    const later = getDtoEdge(1);

    expect(still).toHaveLength(8);
    expect(later.map((point) => point.y)).not.toEqual(still.map((point) => point.y));
    expect(still.map((point) => point.x)).toEqual(later.map((point) => point.x));
  });

  it('G-03: a supported token lights its slot, the unsupported one fades at the ring', () => {
    expect(getToken(0, 0).y).toBe(345);
    // Неподдерживаемый токен (последний, сдвиг ¾ цикла) на доле 0,9 — у кольца и гаснет.
    const unsupported = getToken(3, 1.2);

    expect(unsupported.fade).toBeLessThan(1);
    const arrived = buildMetadataInterpreterCore(8 * 0.8);

    expect(findShape(arrived, 'slot-0')?.styles).toContain('glow');
    expect(findShape(arrived, 'slot-1')?.styles).not.toContain('glow');
  });

  it('G-04: modules above the front are migrated, the crossed row is half done', () => {
    expect(getFrontY(0)).toBe(205);
    expect(checkMigrated(0, 2, 205)).toBe(true);
    expect(checkMigrated(7, 0, 205)).toBe(false);
    // Ряд 4 (центр 210): фронт на середине модуля переводит часть ряда слева.
    expect(checkMigrated(4, 0, 210)).toBe(true);
    expect(checkMigrated(4, 2, 210)).toBe(false);
  });

  it('G-05: review marks walk the orbit', () => {
    const start = getReviewMark(0, 0);

    expect(getReviewMark(0, 4)).not.toEqual(start);
    expect(getReviewMark(0, (Math.PI * 2) / 0.25).x).toBeCloseTo(start.x);
  });

  it('G-06: a beam lifts a module from the lower platform to the upper one', () => {
    expect(getLiftY(0, 0)).toBe(297);
    expect(getLiftY(0, 3)).toBeLessThan(297);
    expect(getLiftY(0, 3)).toBeGreaterThan(107);
  });

  it('H-01: the spiral rises from the seed and widens', () => {
    const seed = getSpiralPoint(0, 0);
    const top = getSpiralPoint(1, 0);

    expect(seed.y).toBeGreaterThan(top.y);
    expect(Math.abs(top.x - 150)).toBeGreaterThan(Math.abs(seed.x - 150));
  });

  it('H-02: the light runs from the chosen card to the slot, cards take turns', () => {
    expect(getJourney(0)).toEqual({ service: 0, phase: 0 });
    expect(getJourney(5).service).toBe(1);
    expect(getRoute(2)[0]?.x).toBe(215);
    expect(findShape(buildClientPathCore(3.8), 'slot')?.styles).toContain('glow');
    expect(findShape(buildClientPathCore(1), 'slot')?.styles).not.toContain('glow');
  });

  it('H-03: screens leave the upper bulb as the lower one fills', () => {
    expect(getScreensLeft(0)).toBe(9);
    expect(getScreensLeft(0.5)).toBe(5);
    expect(getFill(0)).toBeCloseTo(0.45);
  });

  it('H-04: one stream stops while the other keeps flowing', () => {
    const time = 14 * 0.6;

    expect(checkOutage(0, time)).toBe(true);
    expect(checkOutage(1, time)).toBe(false);
    const shapes = buildSingleSourceCore(time);

    expect(findShape(shapes, 'stream-professional-0')?.attrs['opacity']).toBe(0);
    expect(findShape(shapes, 'stream-space-0')?.attrs['opacity']).toBe(1);
  });
});
