import type { CaseKind, CaseStudy } from '../model';

/**
 * Кейсы заданного вида в исходном порядке. Счётчики на экранах берут длину отсюда, а не число
 * из словаря: «инженерные кейсы» Professional — только `engineering`, миссии Space — все кейсы.
 */
export function getCasesByKind(cases: readonly CaseStudy[], kind: CaseKind): CaseStudy[] {
  return cases.filter((item) => item.kind === kind);
}
