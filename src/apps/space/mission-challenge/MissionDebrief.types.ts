import type { ChallengeDebrief } from '../challenge';

export type MissionDebriefProps = {
  debrief: ChallengeDebrief;
  /** Следующая миссия с непройденным челленджем; пустая строка — кнопки нет. */
  nextPath: string;
};
