import type { CaseStudy, Competency, Solution } from '@modules/content';

export type CaseEngineeringProps = {
  engineering: CaseStudy['engineering'];
  solutions: Solution[];
  competencies: Competency[];
};
