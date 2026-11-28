import type { ExpertiseSkill } from '~/model';

export type ExpertiseSkillListProps = {
  skills: readonly ExpertiseSkill[];
  /** Lists the cases behind every skill. */
  withCases?: boolean;
};
