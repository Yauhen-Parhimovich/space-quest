import { CaseLayer } from './case.enums.ts';

/** Layers in reading order: brief (30–60 s) → engineering (3–5 min) → explore (no limit). */
export const CASE_LAYERS: readonly CaseLayer[] = [
  CaseLayer.BRIEF,
  CaseLayer.ENGINEERING,
  CaseLayer.EXPLORE,
];
