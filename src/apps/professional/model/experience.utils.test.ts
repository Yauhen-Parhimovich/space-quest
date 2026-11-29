import { describe, expect, it } from 'vitest';

import { createCaseStudy, createContentBundle, createExperience } from '@modules/content/testing';

import {
  buildCareerEntries,
  formatYearMonth,
  getPeriodMonths,
  toCareerDuration,
  toYearMonth,
} from './experience.utils.ts';

const today = new Date(Date.UTC(2026, 10, 29));

describe('toYearMonth', () => {
  it('formats a date as YYYY-MM in UTC', () => {
    expect(toYearMonth(today)).toBe('2026-11');
  });
});

describe('getPeriodMonths', () => {
  it('counts both the first and the last month', () => {
    expect(getPeriodMonths({ start: '2021-11', end: '2022-05' }, today)).toBe(7);
    expect(getPeriodMonths({ start: '2022-05', end: '2022-12' }, today)).toBe(8);
  });

  it('runs an open period until today', () => {
    expect(getPeriodMonths({ start: '2022-12' }, today)).toBe(48);
  });

  it('counts a period within one month as one month', () => {
    expect(getPeriodMonths({ start: '2022-12', end: '2022-12' }, today)).toBe(1);
  });
});

describe('toCareerDuration', () => {
  it('splits months into years and the rest', () => {
    expect(toCareerDuration(7)).toEqual({ years: 0, months: 7 });
    expect(toCareerDuration(48)).toEqual({ years: 4, months: 0 });
    expect(toCareerDuration(29)).toEqual({ years: 2, months: 5 });
  });
});

describe('formatYearMonth', () => {
  it('uses the standalone month name of the locale', () => {
    expect(formatYearMonth('2022-12', 'en')).toBe('December 2022');
    expect(formatYearMonth('2022-12', 'ru')).toBe('декабрь 2022');
  });
});

describe('buildCareerEntries', () => {
  const bundle = createContentBundle({
    experiences: [
      createExperience({ id: 'first', period: { start: '2021-11', end: '2022-05' }, caseIds: [] }),
      createExperience({ id: 'current', period: { start: '2022-12' }, caseIds: ['G-02', 'G-01'] }),
    ],
    caseStudies: [
      createCaseStudy({ id: 'G-01', slug: 'one' }),
      createCaseStudy({ id: 'G-02', slug: 'two' }),
    ],
  });
  const entries = buildCareerEntries(bundle, today);

  it('puts the newest role first and marks the open one as current', () => {
    expect(entries.map(({ experience, isCurrent }) => [experience.id, isCurrent])).toEqual([
      ['current', true],
      ['first', false],
    ]);
  });

  it('links cases in the order of the experience', () => {
    expect(entries[0]?.cases.map(({ id }) => id)).toEqual(['G-02', 'G-01']);
    expect(entries[1]?.cases).toEqual([]);
  });

  it('measures each role', () => {
    expect(entries.map(({ months }) => months)).toEqual([48, 7]);
  });
});
