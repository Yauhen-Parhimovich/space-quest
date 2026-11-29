import type { ContentBundle, Experience, Period } from '@modules/content';

import { pickByIds } from './case.utils.ts';
import type { CareerDuration, CareerEntry } from './experience.types.ts';

const monthsPerYear = 12;

/** Индекс месяца от нулевого года для значения `YYYY-MM`. */
function toMonthIndex(yearMonth: string): number {
  return Number(yearMonth.slice(0, 4)) * monthsPerYear + Number(yearMonth.slice(5, 7)) - 1;
}

/** `YYYY-MM` даты в UTC, чтобы результат не зависел от часового пояса сборки. */
export function toYearMonth(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** Календарные месяцы периода, включая оба конца; открытый период идёт до `today`. */
export function getPeriodMonths({ start, end }: Period, today: Date): number {
  const last = end ?? toYearMonth(today);
  return Math.max(1, toMonthIndex(last) - toMonthIndex(start) + 1);
}

/** Разбивает число месяцев на целые годы и оставшиеся месяцы. */
export function toCareerDuration(months: number): CareerDuration {
  return { years: Math.floor(months / monthsPerYear), months: months % monthsPerYear };
}

/** `December 2022` в заданной локали, месяц в самостоятельной форме. */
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

/** Роли по дате начала, сначала новые. */
export function sortExperiences(experiences: readonly Experience[]): Experience[] {
  return experiences.toSorted((a, b) => b.period.start.localeCompare(a.period.start));
}

/** Таймлайн карьеры, сначала новая роль; у каждой роли длительность и связанные кейсы. */
export function buildCareerEntries(bundle: ContentBundle, today: Date): CareerEntry[] {
  return sortExperiences(bundle.experiences).map((experience) => ({
    experience,
    isCurrent: experience.period.end === undefined,
    months: getPeriodMonths(experience.period, today),
    cases: pickByIds(bundle.caseStudies, experience.caseIds),
  }));
}
