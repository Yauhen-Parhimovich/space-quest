import { describe, expect, it } from 'vitest';

import { MID_DEPTH, NEAR_DEPTH, REST_DEPTH } from '../model';
import { buildPlaneLookup, getMaskPixel, getPlaneDepth } from './layerMask.utils.ts';
import type { LayerMask } from '../model';

/** Маска 2×1: слева — ближний план, справа — дальний с глубиной 51/255 = 0.2. */
const mask: LayerMask = { width: 2, height: 1, data: [0, 255, 0, 255, 51, 0, 0, 255] };

describe('layer mask', () => {
  it('picks the plane depth: near, then mid, else the far depth', () => {
    expect(getPlaneDepth({ r: 10, g: 200, b: 200 })).toBe(NEAR_DEPTH);
    expect(getPlaneDepth({ r: 10, g: 0, b: 200 })).toBe(MID_DEPTH);
    expect(getPlaneDepth({ r: 51, g: 0, b: 0 })).toBeCloseTo(0.2);
  });

  it('reads the pixel under a frame point, clamped to the edges', () => {
    expect(getMaskPixel(mask, 0.2, 0.5)).toEqual({ r: 0, g: 255, b: 0 });
    expect(getMaskPixel(mask, 0.9, 0.5)).toEqual({ r: 51, g: 0, b: 0 });
    expect(getMaskPixel(mask, 1, 1)).toEqual({ r: 51, g: 0, b: 0 });
    expect(getMaskPixel(mask, -1, -1)).toEqual({ r: 0, g: 255, b: 0 });
  });

  it('gives the depth relative to the rest point', () => {
    const lookup = buildPlaneLookup(mask);
    expect(lookup(0.1, 0.5)).toBeCloseTo(NEAR_DEPTH - REST_DEPTH);
    expect(lookup(0.9, 0.5)).toBeCloseTo(0.2 - REST_DEPTH);
  });
});
