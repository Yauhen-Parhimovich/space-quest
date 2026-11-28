import type { Competency, LabExperiment, Sector, Solution } from '@modules/content';

/** Entities a case links to, resolved from the bundle in the order the case lists them. */
export type CaseRelations = {
  solutions: Solution[];
  competencies: Competency[];
  labs: LabExperiment[];
  sector: Sector | undefined;
};
