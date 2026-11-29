import type { ExpertiseSkill } from '~/model';

export type ExpertiseSkillListProps = {
  skills: readonly ExpertiseSkill[];
  /** Показывает кейсы за каждым навыком. */
  withCases?: boolean;
};
