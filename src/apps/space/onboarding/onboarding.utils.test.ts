import { describe, expect, it } from 'vitest';

import { loadContentBundle } from '@modules/content';

import { SPACE_TEXTS_RU } from '../model';
import { buildQuickRoute, buildRouteTracker } from './onboarding.utils.ts';

const texts = SPACE_TEXTS_RU.onboarding;
const content = await loadContentBundle('ru');
const steps = buildQuickRoute(content, texts);

describe('buildQuickRoute', () => {
  it('leads through a mission, a sandbox and contacts of the real content', () => {
    expect(steps.map(({ code, path }) => [code, path])).toEqual([
      ['FORGE · G-01', '/mission/G-01'],
      ['ASTERION · L01', '/station/lab/L01'],
      ['RELAY', '/sector/relay'],
    ]);
    expect(steps[0]?.title).toBe('Миссия «Один интерфейс, разные API»');
  });

  it('drops a step without its material or system', () => {
    const partial = {
      ...content,
      caseStudies: [],
      sectors: content.sectors.filter(({ id }) => id !== 'relay'),
    };

    expect(buildQuickRoute(partial, texts).map(({ id }) => id)).toEqual(['L01']);
  });
});

describe('buildRouteTracker', () => {
  it('points at the first step that is not done, in any order of visits', () => {
    const tracker = buildRouteTracker(steps, ({ id }) => id === 'G-01' || id === 'relay', texts);

    expect(tracker.current?.id).toBe('L01');
    expect(tracker.count).toBe('2 из 3');
    expect(tracker.steps.map(({ done }) => done)).toEqual([true, false, true]);
  });

  it('has no current step when everything is done', () => {
    const tracker = buildRouteTracker(steps, () => true, texts);

    expect(tracker.current).toBeUndefined();
    expect(tracker.fill).toBe(1);
  });
});
