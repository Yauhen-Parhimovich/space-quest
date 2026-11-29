import type { Competency, LabExperiment, Sector, Solution } from '@modules/content';

/** Сущности, на которые ссылается кейс, взятые из бандла в порядке, заданном кейсом. */
export type CaseRelations = {
  solutions: Solution[];
  competencies: Competency[];
  labs: LabExperiment[];
  sector: Sector | undefined;
};
