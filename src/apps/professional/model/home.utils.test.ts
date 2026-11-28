import { describe, expect, it } from 'vitest';

import { CompetencyDepth } from '@modules/content';
import { createCaseStudy, createCompetency, createExperience } from '@modules/content/testing';

import {
  countEngineeringCases,
  getCoreCompetencies,
  getExperienceYears,
  getFeaturedCases,
  toOrdinal,
  toYear,
} from './home.utils.ts';

describe('getFeaturedCases', () => {
  const cases = [
    createCaseStudy({ id: 'G-01', slug: 'one' }),
    createCaseStudy({ id: 'G-02', slug: 'two' }),
    createCaseStudy({ id: 'G-04', slug: 'four' }),
  ];

  it('keeps the requested order', () => {
    expect(getFeaturedCases(cases, ['G-04', 'G-01']).map(({ id }) => id)).toEqual(['G-04', 'G-01']);
  });

  it('skips unknown IDs', () => {
    expect(getFeaturedCases(cases, ['G-09', 'G-02']).map(({ id }) => id)).toEqual(['G-02']);
  });
});

describe('countEngineeringCases', () => {
  it('ignores independent creations', () => {
    const cases = [
      createCaseStudy({ id: 'G-01' }),
      createCaseStudy({ id: 'H-01', kind: 'independent' }),
    ];

    expect(countEngineeringCases(cases)).toBe(1);
  });
});

describe('getCoreCompetencies', () => {
  it('keeps only core depth', () => {
    const competencies = [
      createCompetency({ id: 'core-one', depth: CompetencyDepth.CORE }),
      createCompetency({ id: 'working-one', depth: CompetencyDepth.WORKING }),
    ];

    expect(getCoreCompetencies(competencies).map(({ id }) => id)).toEqual(['core-one']);
  });
});

describe('toYear', () => {
  it('takes the year of a year-month value', () => {
    expect(toYear('2021-11')).toBe('2021');
  });
});

describe('getExperienceYears', () => {
  const experiences = [
    createExperience({ id: 'later', period: { start: '2022-12' } }),
    createExperience({ id: 'first', period: { start: '2021-11', end: '2022-05' } }),
  ];

  it('counts whole years from the earliest start', () => {
    expect(getExperienceYears(experiences, new Date(2026, 10, 28))).toBe(5);
  });

  it('does not round up an unfinished year', () => {
    expect(getExperienceYears(experiences, new Date(2026, 9, 1))).toBe(4);
  });

  it('is zero without experience', () => {
    expect(getExperienceYears([], new Date(2026, 10, 28))).toBe(0);
  });
});

describe('toOrdinal', () => {
  it('pads a one-based index to two digits', () => {
    expect(toOrdinal(0)).toBe('01');
    expect(toOrdinal(11)).toBe('12');
  });
});
