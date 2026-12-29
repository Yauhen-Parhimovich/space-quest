import { describe, expect, it } from 'vitest';

import { createCaseStudy, createCompetency, createContentBundle } from '@modules/content/testing';

import { buildFinaleSkills, formatSpentTime, getSpentMinutes } from './finale.utils.ts';

const less = 'меньше минуты';

describe('buildFinaleSkills', () => {
  const content = createContentBundle({
    competencyAreas: [
      { id: 'architecture', label: 'Архитектура' },
      { id: 'api', label: 'API' },
      { id: 'graphics', label: 'Графика' },
    ],
    competencies: [
      createCompetency({ id: 'modularity', area: 'architecture' }),
      createCompetency({ id: 'system-design', area: 'architecture' }),
      createCompetency({ id: 'api-contracts', area: 'api' }),
      createCompetency({ id: 'webgl', area: 'graphics' }),
    ],
    caseStudies: [
      createCaseStudy({
        id: 'G-01',
        slug: 'first',
        competencyIds: ['modularity', 'system-design'],
      }),
      createCaseStudy({ id: 'G-02', slug: 'second', competencyIds: ['modularity'] }),
      createCaseStudy({ id: 'G-03', slug: 'third', competencyIds: ['api-contracts'] }),
    ],
  });

  it('counts a mission once per area and skips areas without missions', () => {
    expect(buildFinaleSkills(content, (id) => id !== 'G-03')).toEqual([
      { id: 'architecture', label: 'Архитектура', done: 2 },
      { id: 'api', label: 'API', done: 0 },
    ]);
  });
});

describe('time in Space', () => {
  it('spans the first and the last event in any order', () => {
    expect(getSpentMinutes([])).toBe(0);
    expect(getSpentMinutes([{ at: '2026-12-01T10:00:00.000Z' }])).toBe(0);
    expect(
      getSpentMinutes([
        { at: '2026-12-01T10:20:30.000Z' },
        { at: '2026-12-01T10:00:00.000Z' },
        { at: '2026-12-01T10:05:00.000Z' },
      ]),
    ).toBe(20);
  });

  it('is written in the units that fit', () => {
    expect(formatSpentTime('ru', 0, less)).toBe(less);
    expect(formatSpentTime('ru', 25, less)).toMatch(/^25\sмин$/);
    expect(formatSpentTime('ru', 120, less)).toMatch(/^2\sч$/);
    expect(formatSpentTime('ru', 125, less)).toMatch(/^2\sч 5\sмин$/);
    expect(formatSpentTime('en', 3 * 24 * 60 + 5, less)).toBe('3 days');
  });
});
