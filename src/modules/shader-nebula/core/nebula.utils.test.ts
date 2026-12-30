import { describe, expect, it } from 'vitest';

import { buildNebulaOutput, toRgb } from './nebula.utils.ts';

describe('toRgb', () => {
  it.each([
    [0, [1, 0, 0]],
    [120, [0, 1, 0]],
    [240, [0, 0, 1]],
    [360, [1, 0, 0]],
    [-120, [0, 0, 1]],
  ])('turns hue %i into a pure channel', (hue, expected) => {
    const color = toRgb(hue, 1, 0.5);
    for (const [index, value] of expected.entries()) {
      expect(color[index]).toBeCloseTo(value);
    }
  });
});

describe('buildNebulaOutput', () => {
  it('counts noise samples per pixel from the octaves', () => {
    const input = { scale: 3, hue: 200, speed: 1 };
    expect(buildNebulaOutput({ ...input, octaves: 1 }).noiseSamples).toBe(3);
    expect(buildNebulaOutput({ ...input, octaves: 6 }).noiseSamples).toBe(18);
  });

  it('keeps every colour channel inside 0–1 at the edges of the hue range', () => {
    for (const hue of [0, 180, 360]) {
      const { gas, core } = buildNebulaOutput({ scale: 1, octaves: 1, speed: 0, hue });
      for (const channel of [...gas, ...core]) {
        expect(channel).toBeGreaterThanOrEqual(0);
        expect(channel).toBeLessThanOrEqual(1);
      }
    }
  });
});
