import type { LabExperiment, Sector } from '@modules/content';

export type CaseExploreProps = {
  labs: LabExperiment[];
  sector: Sector | undefined;
  /** Localized path of the lab section. */
  labsTo: string;
  missionUrl: string;
};
