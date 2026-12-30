import type { CaseStudy, Competency, CompetencyArea, LabExperiment } from '@modules/content';

/** Навык с подтверждающими кейсами в порядке кейсов. */
export type ExpertiseSkill = {
  competency: Competency;
  cases: CaseStudy[];
  /** Песочницы, где навык показан на синтетических данных: не коммерческий опыт. */
  labs: LabExperiment[];
};

/** Направление компетенций инженерной карты: его навыки и все кейсы за ними. */
export type ExpertiseArea = {
  area: CompetencyArea;
  skills: ExpertiseSkill[];
  cases: CaseStudy[];
};
