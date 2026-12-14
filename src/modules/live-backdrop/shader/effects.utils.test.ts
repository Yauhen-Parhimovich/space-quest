import { describe, expect, it } from 'vitest';

import { LiveEffectKind, SPACE_BACKDROPS } from '@modules/space-assets';
import type { FramePoint, LiveEffect } from '@modules/space-assets';

import { LIVE_EFFECT_LIMIT } from '../model';
import { LIVE_EFFECT_CODES } from './effects.constants.ts';
import { packLiveEffects } from './effects.utils.ts';

/** Челноки влетают из-за края: точки маршрута — с запасом кадра в обе стороны. */
const edgeMargin = 0.05;

function getPoints(effect: LiveEffect): FramePoint[] {
  if (effect.kind === LiveEffectKind.SHUTTLE) {
    return [effect.from, effect.via, effect.to];
  }
  if (effect.kind === LiveEffectKind.LASER) {
    return [effect.from, effect.to];
  }
  if ('area' in effect) {
    const { area } = effect;
    return [
      { u: area.x, v: area.y },
      { u: area.x + area.width, v: area.y + area.height },
    ];
  }
  return [effect.at];
}

function checkInFrame(point: FramePoint, margin: number): boolean {
  return [point.u, point.v].every((value) => value >= -margin && value <= 1 + margin);
}

const beacon: LiveEffect = {
  kind: LiveEffectKind.BEACON,
  at: { u: 0.25, v: 0.5 },
  radius: 3,
  period: 2,
  phase: 0.5,
  depth: 0.8,
  tint: [1, 0.5, 0.25],
};

describe('live effects', () => {
  it('keeps every effect inside its frame and within the shader limit', () => {
    const scenes = SPACE_BACKDROPS.filter((backdrop) => backdrop.effects);
    expect(scenes.length).toBeGreaterThan(0);
    for (const { effects = [] } of scenes) {
      expect(effects.length).toBeLessThanOrEqual(LIVE_EFFECT_LIMIT);
      for (const effect of effects) {
        const margin = effect.kind === LiveEffectKind.SHUTTLE ? edgeMargin : 0;
        expect(getPoints(effect).every((point) => checkInFrame(point, margin))).toBe(true);
        expect(effect.depth).toBeGreaterThanOrEqual(0);
        expect(effect.depth).toBeLessThan(1);
        expect(effect.period).toBeGreaterThan(0);
        expect(effect.tint.every((channel) => channel >= 0 && channel <= 1)).toBe(true);
      }
    }
  });

  it('uses every effect kind in some scene', () => {
    const kinds = new Set(
      SPACE_BACKDROPS.flatMap(({ effects = [] }) => effects.map((effect) => effect.kind)),
    );
    expect(kinds).toEqual(new Set(Object.values(LiveEffectKind)));
  });

  it('packs an effect into three vectors with the kind code and plane depth', () => {
    const { data, count } = packLiveEffects([beacon]);
    expect(count).toBe(1);
    expect(Array.from(data.slice(0, 12))).toEqual([
      0.25,
      0.5,
      3,
      0,
      0,
      0,
      2,
      0.5,
      1,
      0.5,
      0.25,
      Math.fround(LIVE_EFFECT_CODES[LiveEffectKind.BEACON] + 0.8),
    ]);
    expect(data.slice(12).every((value) => value === 0)).toBe(true);
  });

  it('packs a laser by its ends and a lamp by its corners and chance', () => {
    const { data } = packLiveEffects([
      {
        ...beacon,
        kind: LiveEffectKind.LASER,
        from: { u: 0, v: 0.5 },
        to: { u: 1, v: 0.25 },
        strength: 0.5,
      },
      {
        ...beacon,
        kind: LiveEffectKind.FLICKER,
        area: { x: 0.25, y: 0.5, width: 0.25, height: 0.125 },
        strength: 0.5,
        chance: 0.125,
      },
    ]);
    expect(Array.from(data.slice(0, 6))).toEqual([0, 0.5, 1, 0.25, 0.5, 0]);
    expect(Array.from(data.slice(12, 18))).toEqual([0.25, 0.5, 0.5, 0.625, 0.5, 0.125]);
  });

  it('drops effects over the limit', () => {
    const { count } = packLiveEffects(Array.from({ length: LIVE_EFFECT_LIMIT + 3 }, () => beacon));
    expect(count).toBe(LIVE_EFFECT_LIMIT);
  });
});
