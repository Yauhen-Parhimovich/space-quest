import { describe, expect, it } from 'vitest';

import {
  createCaseStudy,
  createContentBundle,
  createLabExperiment,
} from '@modules/content/testing';

import { buildChallenge, findNextChallenge } from './challenge.utils.ts';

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

  it('names the mission every option comes from', () => {
    const options = buildChallenge(content, 'G-01')?.options ?? [];
    const sources = options.map((option) => [option.text, option.source.id]);

    expect(new Map(sources.map(([text, id]) => [text, id]))).toEqual(
      new Map([
        ['own-1', 'G-01'],
        ['other-a', 'G-02'],
        ['other-b', 'G-03'],
      ]),
    );
  });

  it.each([
    ['Альтернативы — кодогенерация, мапперы.', 'Кодогенерация, мапперы.'],
    ['Alternatives — a state machine.', 'A state machine.'],
    ['Просто компромисс.', ''],
  ])('builds the debrief from the mission data: %s', (line, alternatives) => {
    const bundle = createContentBundle({
      labs: [createLabExperiment({ id: 'L01', slug: 'lab', track: 'engineering' })],
      caseStudies: [
        createCaseStudy({
          id: 'G-01',
          engineering: { context: 'ctx', tradeoffs: ['own', line], claims: [] },
          explore: { labIds: ['L99', 'L01'], sectorId: 'forge' },
        }),
        createCase('G-02', ['other']),
      ],
    });

    expect(buildChallenge(bundle, 'G-01')?.debrief).toEqual({
      decision: 'Fixture decision',
      price: 'own',
      gain: 'Fixture outcome',
      alternatives,
      labId: 'L01',
    });
  });
});

describe('findNextChallenge', () => {
  it('takes the next mission in order and wraps around after the last one', () => {
    expect(findNextChallenge(content, 'G-01', () => false)).toBe('G-02');
    expect(findNextChallenge(content, 'G-04', () => false)).toBe('G-01');
  });

  it('skips passed challenges and returns nothing when all are passed', () => {
    expect(findNextChallenge(content, 'G-01', (id) => id === 'G-02')).toBe('G-03');
    expect(findNextChallenge(content, 'G-01', () => true)).toBeUndefined();
  });
});
