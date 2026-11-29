import type { CaseStudy, Competency, CompetencyArea } from '@modules/content';

/** Навык с подтверждающими кейсами в порядке кейсов. */
export type ExpertiseSkill = {
  competency: Competency;
  cases: CaseStudy[];
};

/** Направление компетенций инженерной карты: его навыки и все кейсы за ними. */
export type ExpertiseArea = {
  area: CompetencyArea;
  skills: ExpertiseSkill[];
  cases: CaseStudy[];
};
