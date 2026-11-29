import type { Experience, Profile } from '@modules/content';

export type ResumeSheetProps = {
  profile: Profile;
  /** Роли, сначала новые. */
  experiences: readonly Experience[];
  /** Ключевые и рабочие навыки. */
  skills: readonly string[];
  additional: readonly string[];
};
