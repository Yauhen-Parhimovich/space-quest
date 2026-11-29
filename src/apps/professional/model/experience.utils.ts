import type { ContentBundle, Experience, Period } from '@modules/content';

import { pickByIds } from './case.utils.ts';
import type { CareerDuration, CareerEntry } from './experience.types.ts';

const monthsPerYear = 12;

/** Month index counted from year 0 of a `YYYY-MM` value. */
function toMonthIndex(yearMonth: string): number {
  return Number(yearMonth.slice(0, 4)) * monthsPerYear + Number(yearMonth.slice(5, 7)) - 1;
}

/** `YYYY-MM` of a date in UTC, so the result does not depend on the time zone of the build. */
export function toYearMonth(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** Calendar months of a period including both ends; an open period runs until `today`. */
export function getPeriodMonths({ start, end }: Period, today: Date): number {
  const last = end ?? toYearMonth(today);
  return Math.max(1, toMonthIndex(last) - toMonthIndex(start) + 1);
}

/** Splits a number of months into whole years and the remaining months. */
export function toCareerDuration(months: number): CareerDuration {
  return { years: Math.floor(months / monthsPerYear), months: months % monthsPerYear };
}

/** `December 2022` in the given locale, with the month in its standalone form. */
export function formatYearMonth(yearMonth: string, locale: string): string {
  const date = new Date(Date.UTC(Number(yearMonth.slice(0, 4)), Number(yearMonth.slice(5, 7)) - 1));
  const parts = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(date);
  const month = parts.find(({ type }) => type === 'month')?.value ?? '';
  const year = parts.find(({ type }) => type === 'year')?.value ?? '';
  return `${month} ${year}`;
}

/** Roles ordered by start, newest first. */
export function sortExperiences(experiences: readonly Experience[]): Experience[] {
  return experiences.toSorted((a, b) => b.period.start.localeCompare(a.period.start));
}

/** The career timeline, newest role first, each role with its length and linked cases. */
export function buildCareerEntries(bundle: ContentBundle, today: Date): CareerEntry[] {
  return sortExperiences(bundle.experiences).map((experience) => ({
    experience,
    isCurrent: experience.period.end === undefined,
    months: getPeriodMonths(experience.period, today),
    cases: pickByIds(bundle.caseStudies, experience.caseIds),
  }));
}
