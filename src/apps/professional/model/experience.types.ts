import type { CaseStudy, Experience } from '@modules/content';

/** Запись карьеры на таймлайне: роль, её длительность и кейсы, которые из неё выросли. */
export type CareerEntry = {
  experience: Experience;
  isCurrent: boolean;
  /** Календарные месяцы роли, считая первый и последний. */
  months: number;
  cases: CaseStudy[];
};

/** Целые годы и оставшиеся месяцы длительности. */
export type CareerDuration = { years: number; months: number };
