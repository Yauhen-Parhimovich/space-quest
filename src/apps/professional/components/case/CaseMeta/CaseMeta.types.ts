import type { CaseStudy, Sector } from '@modules/content';

export type CaseMetaProps = {
  item: CaseStudy;
  sector: Sector | undefined;
  missionUrl: string;
};
