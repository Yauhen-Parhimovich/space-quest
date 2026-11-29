import type { LabExperiment, Sector } from '@modules/content';

export type CaseExploreProps = {
  labs: LabExperiment[];
  sector: Sector | undefined;
  /** Локализованный путь раздела лаборатории. */
  labsTo: string;
  missionUrl: string;
};
