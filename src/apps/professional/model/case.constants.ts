import { CaseLayer } from './case.enums.ts';

/** Слои в порядке чтения: кратко (30–60 с) → инженерный (3–5 мин) → исследовать (без лимита). */
export const CASE_LAYERS: readonly CaseLayer[] = [
  CaseLayer.BRIEF,
  CaseLayer.ENGINEERING,
  CaseLayer.EXPLORE,
];
