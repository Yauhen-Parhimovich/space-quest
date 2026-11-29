import type { Experience, Profile } from '@modules/content';

export type ResumeSheetProps = {
  profile: Profile;
  /** Roles newest first. */
  experiences: readonly Experience[];
  /** Core and working skills. */
  skills: readonly string[];
  additional: readonly string[];
};
