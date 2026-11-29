import type { CaseStudy, Experience } from '@modules/content';

/** A career entry of the timeline: the role, its length and the cases that came out of it. */
export type CareerEntry = {
  experience: Experience;
  isCurrent: boolean;
  /** Calendar months the role covers, counting the first and the last month. */
  months: number;
  cases: CaseStudy[];
};

/** Whole years and the remaining months of a duration. */
export type CareerDuration = { years: number; months: number };
