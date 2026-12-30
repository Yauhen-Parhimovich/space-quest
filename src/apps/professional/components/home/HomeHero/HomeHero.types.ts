import type { Profile } from '@modules/content';

export type HomeHeroProps = {
  profile: Profile;
  /** Полных лет коммерческой разработки. */
  years: number;
  /** Число инженерных проектов с разбором. */
  caseCount: number;
  projectsTo: string;
  resumeTo: string;
  contactTo: string;
};
