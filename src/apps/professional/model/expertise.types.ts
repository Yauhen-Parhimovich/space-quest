import type { CaseStudy, Competency, CompetencyArea } from '@modules/content';

/** A skill with the cases that prove it, in case order. */
export type ExpertiseSkill = {
  competency: Competency;
  cases: CaseStudy[];
};

/** A competency direction of the engineering map: its skills and every case behind them. */
export type ExpertiseArea = {
  area: CompetencyArea;
  skills: ExpertiseSkill[];
  cases: CaseStudy[];
};
