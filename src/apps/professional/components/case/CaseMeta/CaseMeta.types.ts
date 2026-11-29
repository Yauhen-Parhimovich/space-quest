import type { CaseStudy, Sector } from '@modules/content';

export type CaseMetaProps = {
  item: CaseStudy;
  sector: Sector | undefined;
  /** Нет, пока Universe не готова. */
  missionUrl: string | undefined;
};
