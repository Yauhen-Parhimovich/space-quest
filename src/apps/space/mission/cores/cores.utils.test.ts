import { describe, expect, it } from 'vitest';

import { checkMigrated, getFrontY } from './migrationFront.utils.ts';
import { getReviewMark } from './reuseNetwork.utils.ts';
import { buildSingleSourceCore, checkOutage } from './singleSource.utils.ts';
import type { CoreShape } from '../mission.types.ts';

function findShape(shapes: CoreShape[], id: string): CoreShape | undefined {
  return shapes.find((shape) => shape.id === id);
}

describe('mission cores', () => {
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

  it('H-04: one stream stops while the other keeps flowing', () => {
    const time = 14 * 0.6;

    expect(checkOutage(0, time)).toBe(true);
    expect(checkOutage(1, time)).toBe(false);
    const shapes = buildSingleSourceCore(time);

    expect(findShape(shapes, 'stream-professional-0')?.attrs['opacity']).toBe(0);
    expect(findShape(shapes, 'stream-space-0')?.attrs['opacity']).toBe(1);
  });
});
