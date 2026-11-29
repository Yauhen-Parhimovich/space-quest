import type { MissionChallenge } from '../challenge';

export type MissionChallengeProps = {
  challenge: MissionChallenge;
  /** Челлендж уже пройден раньше (из прогресса). */
  passed: boolean;
};

export type MissionChallengeEmits = { pass: [] };
