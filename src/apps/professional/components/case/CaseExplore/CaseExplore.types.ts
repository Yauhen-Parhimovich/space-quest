import type { LabExperiment } from '@modules/content';

export type CaseExploreProps = {
  labs: LabExperiment[];
  /** Локализованный путь раздела лаборатории. */
  labsTo: string;
};
