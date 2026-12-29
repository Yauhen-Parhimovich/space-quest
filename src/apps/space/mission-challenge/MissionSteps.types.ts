import type { ChallengeStep } from '../challenge';

export type MissionStepsProps = {
  /** Шаги в начальном порядке. */
  steps: ChallengeStep[];
};

export type MissionStepsEmits = {
  /** Нажата «Проверить порядок»: шаги в порядке посетителя. */
  check: [steps: ChallengeStep[]];
};
