import type { ChallengeLine } from '../challenge';

export type MissionViolationProps = {
  lines: ChallengeLine[];
  /** Строки, которые уже выбирали: нарушения в них нет. */
  wrongIds: string[];
};

export type MissionViolationEmits = { choose: [line: ChallengeLine] };
