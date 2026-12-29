import type { MissionChallenge } from '../challenge';

export type MissionChallengeProps = {
  challenge: MissionChallenge;
  /** Челлендж уже пройден раньше (из прогресса). */
  passed: boolean;
  /** Следующая миссия с непройденным челленджем; пустая строка — кнопки нет. */
  nextPath: string;
};

export type MissionChallengeEmits = { pass: [] };
