import { describe, expect, it } from 'vitest';

import { QualityPreset } from '@modules/renderer';

import { FRAME_SAMPLE_MIN, SLOW_FRAME_MS, TARGET_FRAME_MS } from '../model';
import {
  checkSlowFrames,
  getEffectiveQuality,
  getLowerQuality,
  getMedianFrameMs,
} from './performance.utils.ts';

function repeat(value: number, count: number): number[] {
  return Array.from({ length: count }, () => value);
}

describe('performance utils', () => {
  it('takes the median frame time', () => {
    expect(getMedianFrameMs([])).toBeUndefined();
    expect(getMedianFrameMs([30, 10, 20])).toBe(20);
    expect(getMedianFrameMs([40, 10, 20, 30])).toBe(25);
  });

  it('reports a slow flight only with enough samples over the budget', () => {
    expect(checkSlowFrames(repeat(TARGET_FRAME_MS, FRAME_SAMPLE_MIN))).toBe(false);
    expect(checkSlowFrames(repeat(SLOW_FRAME_MS + 5, FRAME_SAMPLE_MIN))).toBe(true);
    expect(checkSlowFrames(repeat(SLOW_FRAME_MS + 5, FRAME_SAMPLE_MIN - 1))).toBe(false);
  });

  it('ignores single spikes such as garbage collection', () => {
    const samples = [...repeat(TARGET_FRAME_MS, FRAME_SAMPLE_MIN), 500, 300, 200];
    expect(checkSlowFrames(samples)).toBe(false);
  });

  it('steps the quality down to low and no further', () => {
    expect(getLowerQuality(QualityPreset.HIGH)).toBe(QualityPreset.MEDIUM);
    expect(getLowerQuality(QualityPreset.MEDIUM)).toBe(QualityPreset.LOW);
    expect(getLowerQuality(QualityPreset.LOW)).toBeUndefined();
  });

  it('caps the requested quality by the measured limit', () => {
    expect(getEffectiveQuality(QualityPreset.HIGH)).toBe(QualityPreset.HIGH);
    expect(getEffectiveQuality(QualityPreset.HIGH, QualityPreset.MEDIUM)).toBe(
      QualityPreset.MEDIUM,
    );
    expect(getEffectiveQuality(QualityPreset.LOW, QualityPreset.MEDIUM)).toBe(QualityPreset.LOW);
  });
});
