import { describe, expect, it } from 'vitest';

import { MISSION_HOLOGRAMS } from './hologram';
import { MISSION_CORES } from './mission.constants.ts';
import { MissionLayer } from './mission.enums.ts';
import type { CoreShape } from './mission.types.ts';

/** Числа атрибутов фигуры (координаты, радиусы, размеры). */
function getNumbers(shape: CoreShape): number[] {
  return Object.entries(shape.attrs)
    .filter(([name]) => ['cx', 'cy', 'x', 'y', 'x1', 'y1', 'x2', 'y2'].includes(name))
    .map(([, value]) => Number(value));
}

const cases = Object.entries(MISSION_CORES);

describe('mission cores registry', () => {
  it('gives every case of the board a hologram or its own core, never both', () => {
    const ids = [...Object.keys(MISSION_HOLOGRAMS), ...cases.map(([id]) => id)].toSorted();

    expect(ids).toEqual([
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

  it.each(cases)('%s draws unique shapes inside the 300×400 field', (_, build) => {
    for (const time of [0, 3.7, 41]) {
      const shapes = build?.(time) ?? [];
      const ids = shapes.map((shape) => shape.id);

      expect(shapes.length).toBeGreaterThan(5);
      expect(new Set(ids).size).toBe(ids.length);
      for (const value of shapes.flatMap(getNumbers)) {
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(400);
      }
    }
  });

  it.each(cases)(
    '%s lights its own shapes on the engineering layer and moves in time',
    (_, build) => {
      const still = build?.(0) ?? [];
      const later = build?.(2.5) ?? [];

      expect(still.some((shape) => shape.lit === MissionLayer.ENGINEERING)).toBe(true);
      expect(later).not.toEqual(still);
    },
  );
});
