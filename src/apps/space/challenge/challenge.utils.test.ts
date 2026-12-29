import { describe, expect, it } from 'vitest';

import {
  createCaseStudy,
  createContentBundle,
  createLabExperiment,
} from '@modules/content/testing';

import { buildChallenge, checkChallenge, findNextChallenge } from './challenge.utils.ts';

const seeds = Array.from({ length: 400 }, (_, index) => index * 7919);

type CaseOverrides = Parameters<typeof createCaseStudy>[0];

function createCase(id: string, tradeoffs: string[], overrides: CaseOverrides = {}) {
  return createCaseStudy({
    id,
    engineering: { context: 'ctx', tradeoffs, claims: [] },
    ...overrides,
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
    const challenge = buildChallenge(content, 'G-01', 1);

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
    const first = buildChallenge(content, 'G-02', 1);
    expect(buildChallenge(content, 'G-02', 1)).toEqual(first);
    expect(new Set(first?.options.map((option) => option.id)).size).toBe(first?.options.length);
  });

  it('returns nothing for an unknown case or a case without trade-offs', () => {
    expect(buildChallenge(content, 'G-99', 1)).toBeUndefined();
    expect(buildChallenge(content, 'G-05', 1)).toBeUndefined();
  });

  it('returns nothing when other cases offer no distractors', () => {
    const single = createContentBundle({ caseStudies: [createCase('G-01', ['own'])] });
    expect(buildChallenge(single, 'G-01', 1)).toBeUndefined();
  });

  it('names the mission every option comes from', () => {
    const options = buildChallenge(content, 'G-01', 1)?.options ?? [];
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

    expect(buildChallenge(bundle, 'G-01', 1)?.debrief).toEqual({
      decision: 'Fixture decision',
      price: 'own',
      gain: 'Fixture outcome',
      alternatives,
      labId: 'L01',
    });
  });
});

describe('buildChallenge options', () => {
  const domains = createContentBundle({
    caseStudies: [
      createCase('G-01', ['own'], {
        competencyIds: ['vue'],
        explore: { labIds: [], sectorId: 'forge' },
      }),
      createCase('G-02', ['far-1'], {
        competencyIds: ['testing'],
        explore: { labIds: [], sectorId: 'nexus' },
      }),
      createCase('G-03', ['far-2'], {
        competencyIds: ['testing'],
        explore: { labIds: [], sectorId: 'nexus' },
      }),
      createCase('G-04', ['skill'], {
        competencyIds: ['vue'],
        explore: { labIds: [], sectorId: 'chronos' },
      }),
      createCase('G-05', ['same-1', 'same-2', 'Alternatives — a, b.'], {
        competencyIds: ['testing'],
        explore: { labIds: [], sectorId: 'forge' },
      }),
    ],
  });

  it('prefers the same system, then a shared competency, one option per mission', () => {
    const texts = new Set<string>();
    for (const seed of seeds) {
      const options = buildChallenge(domains, 'G-01', seed)?.options ?? [];
      const sources = options.map((option) => option.source.id);
      for (const option of options) {
        texts.add(option.text);
      }

      expect(options).toHaveLength(4);
      expect(new Set(sources).size).toBe(4);
      expect(sources).toEqual(expect.arrayContaining(['G-01', 'G-04', 'G-05']));
    }
    // Все компромиссы пула встречаются, строка альтернатив — никогда.
    expect([...texts].toSorted()).toEqual(['far-1', 'far-2', 'own', 'same-1', 'same-2', 'skill']);
  });

  it.each(['G-01', 'G-02', 'G-05'])('spreads the right answer of %s over all positions', (id) => {
    const counts = [0, 0, 0, 0];
    for (const seed of seeds) {
      const options = buildChallenge(domains, id, seed)?.options ?? [];
      const position = options.findIndex((option) => option.correct);
      counts[position] = (counts[position] ?? 0) + 1;
    }

    // Поровну было бы по 100 из 400; допуск — около четырёх стандартных отклонений.
    for (const count of counts) {
      expect(count).toBeGreaterThan(65);
      expect(count).toBeLessThan(135);
    }
  });
});

describe('checkChallenge', () => {
  it('agrees with the built challenge', () => {
    for (const id of ['G-01', 'G-04', 'G-05', 'G-99']) {
      expect(checkChallenge(content, id)).toBe(buildChallenge(content, id, 1) !== undefined);
    }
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
