/** Миссия, из которой взят вариант: в разборе неверного ответа она названа. */
type ChallengeSource = { id: string; title: string };

export type ChallengeOption = {
  /** Порядковый ID варианта в показанном списке. */
  id: string;
  text: string;
  correct: boolean;
  source: ChallengeSource;
};

/** Разбор верного ответа — только данные миссии, новых текстов в нём нет. */
export type ChallengeDebrief = {
  decision: string;
  /** Чем заплатили: верный вариант челленджа. */
  price: string;
  gain: string;
  /** Альтернативы из компромиссов миссии; пустая строка, если они не описаны. */
  alternatives: string;
  /** Первая песочница миссии, которая открывается в Space. */
  labId: string | undefined;
};

export type MissionChallenge = {
  caseId: string;
  options: ChallengeOption[];
  debrief: ChallengeDebrief;
};
