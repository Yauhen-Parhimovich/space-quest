export type ChallengeOption = {
  /** Порядковый ID варианта в показанном списке. */
  id: string;
  text: string;
  correct: boolean;
};

export type MissionChallenge = {
  caseId: string;
  options: ChallengeOption[];
};
