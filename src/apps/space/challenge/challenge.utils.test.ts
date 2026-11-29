import { describe, expect, it } from 'vitest';

import { createCaseStudy, createContentBundle } from '@modules/content/testing';

import { buildChallenge } from './challenge.utils.ts';

function createCase(id: string, tradeoffs: string[]) {
  return createCaseStudy({
    id,
    engineering: { context: 'ctx', tradeoffs, claims: [] },
  });
}

const content = createContentBundle({
  caseStudies: [
    createCase('G-01', ['own-1', 'own-2']),
    createCase('G-02', ['other-a']),
    createCase('G-03', ['other-b']),
    createCase('G-04', ['own-2']),
    createCase('G-05', []),
  ],
});

describe('buildChallenge', () => {
  it('mixes the first trade-off of the case with trade-offs of other cases', () => {
    const challenge = buildChallenge(content, 'G-01');

    expect(challenge?.options.map((option) => option.text).toSorted()).toEqual([
      'other-a',
      'other-b',
      'own-1',
    ]);
    expect(challenge?.options.filter((option) => option.correct).map((o) => o.text)).toEqual([
      'own-1',
    ]);
  });

  it('is deterministic and gives options unique ids', () => {
    const first = buildChallenge(content, 'G-02');
    expect(buildChallenge(content, 'G-02')).toEqual(first);
    expect(new Set(first?.options.map((option) => option.id)).size).toBe(first?.options.length);
  });

  it('returns nothing for an unknown case or a case without trade-offs', () => {
    expect(buildChallenge(content, 'G-99')).toBeUndefined();
    expect(buildChallenge(content, 'G-05')).toBeUndefined();
  });

  it('returns nothing when other cases offer no distractors', () => {
    const single = createContentBundle({ caseStudies: [createCase('G-01', ['own'])] });
    expect(buildChallenge(single, 'G-01')).toBeUndefined();
  });
});
