import { describe, expect, it } from 'vitest';

import {
  getDrift,
  getLiveOffset,
  stepShift,
  toOrientationTarget,
  toPointerTarget,
  toScreenShift,
} from './parallax.utils.ts';

describe('shift inputs', () => {
  it('maps the pointer to −1…1 from the window center', () => {
    expect(toPointerTarget(500, 250, 1000, 500)).toEqual({ x: 0, y: 0 });
    expect(toPointerTarget(0, 500, 1000, 500)).toEqual({ x: -1, y: 1 });
    expect(toPointerTarget(2000, 0, 1000, 500)).toEqual({ x: 1, y: -1 });
    expect(toPointerTarget(10, 10, 0, 0)).toEqual({ x: 0, y: 0 });
  });

  it('maps the device tilt around a phone held at 45°', () => {
    expect(toOrientationTarget(0, 45)).toEqual({ x: 0, y: 0 });
    expect(toOrientationTarget(12.5, 70)).toEqual({ x: 0.5, y: 1 });
    expect(toOrientationTarget(-90, 0)).toEqual({ x: -1, y: -1 });
    expect(toOrientationTarget(null, null)).toEqual({ x: 0, y: 0 });
  });

  it('smooths the shift toward the target', () => {
    expect(stepShift({ x: 0, y: 1 }, { x: 1, y: 0 }, 0.25)).toEqual({ x: 0.25, y: 0.75 });
  });

  it('breathes slowly within the frame', () => {
    expect(getDrift(0)).toEqual({ x: 0, y: 0 });
    for (const time of [1, 10, 100, 1000]) {
      const drift = getDrift(time);
      expect(Math.abs(drift.x)).toBeLessThanOrEqual(0.43);
      expect(Math.abs(drift.y)).toBeLessThanOrEqual(0.2);
    }
  });
});

describe('offset', () => {
  it('scales the shift and drift, the pointer weaker vertically', () => {
    const offset = getLiveOffset({ x: 1, y: 1 }, { x: 0, y: 0.4 }, 0.1);
    expect(offset.x).toBeCloseTo(0.1);
    expect(offset.y).toBeCloseTo(0.1);
  });

  it('turns frame fractions into screen pixels', () => {
    expect(toScreenShift({ x: 0.01, y: -0.02 }, 1600, 900)).toEqual({ x: 16, y: -18 });
  });

  it('keeps the strongest offset inside the frame margin', () => {
    // Ближний план на пределе сдвига и «дыхания» уходит не дальше запаса кадра 1.08 (4 % с края).
    const offset = getLiveOffset({ x: 1, y: 1 }, { x: 0.43, y: 0.2 }, 0.035);
    expect(Math.abs(offset.x * 0.5)).toBeLessThan(0.04);
    expect(Math.abs(offset.y * 0.5)).toBeLessThan(0.04);
  });
});
