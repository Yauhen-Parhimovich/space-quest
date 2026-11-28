import { CaseKind, CompetencyDepth } from '@modules/content';
import type { CaseStudy, Competency, Experience } from '@modules/content';

const monthsPerYear = 12;

/** Cases with the given IDs, in the order of `ids`; unknown IDs are skipped. */
export function getFeaturedCases(cases: readonly CaseStudy[], ids: readonly string[]): CaseStudy[] {
  return ids.flatMap((id) => cases.filter((item) => item.id === id));
}

/** Number of commercial engineering cases (independent creations are not counted). */
export function countEngineeringCases(cases: readonly CaseStudy[]): number {
  return cases.filter(({ kind }) => kind === CaseKind.ENGINEERING).length;
}

/** Competencies backed by years of confirmed practice. */
export function getCoreCompetencies(competencies: readonly Competency[]): Competency[] {
  return competencies.filter(({ depth }) => depth === CompetencyDepth.CORE);
}

/** Year of a `YYYY-MM` value. */
export function toYear(yearMonth: string): string {
  return yearMonth.slice(0, 4);
}

/** Whole years from the earliest experience start to `today`; 0 without experience. */
export function getExperienceYears(experiences: readonly Experience[], today: Date): number {
  const starts = experiences.map(({ period }) => period.start);
  if (starts.length === 0) {
    return 0;
  }
  const firstStart = starts.reduce((earliest, start) => (start < earliest ? start : earliest));
  const startYear = Number(toYear(firstStart));
  const startMonth = Number(firstStart.slice(5, 7));
  const months =
    (today.getFullYear() - startYear) * monthsPerYear + (today.getMonth() + 1 - startMonth);
  return Math.max(0, Math.floor(months / monthsPerYear));
}

/** Two-digit display number of a zero-based list index: `0` → `01`. */
export function toOrdinal(index: number): string {
  return String(index + 1).padStart(2, '0');
}
