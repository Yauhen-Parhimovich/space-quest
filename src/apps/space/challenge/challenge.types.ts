import type { ChallengeKind } from './challenge.enums.ts';

/** Миссия, из которой взят вариант: в разборе неверного ответа она названа. */
type ChallengeSource = { id: string; title: string };

export type ChallengeOption = {
  /** Порядковый ID варианта в показанном списке. */
  id: string;
  text: string;
  correct: boolean;
  source: ChallengeSource;
};

export type ChallengeStep = {
  id: string;
  text: string;
  /** Место в верном порядке, с нуля. */
  position: number;
};

/** Разбор верного ответа — только данные миссии, новых текстов в нём нет. */
export type ChallengeDebrief = {
  decision: string;
  /** Шаги в верном порядке; пустой список, если челлендж не про порядок. */
  steps: string[];
  /** Чем заплатили: первый компромисс миссии. */
  price: string;
  gain: string;
  /** Альтернативы из компромиссов миссии; пустая строка, если они не описаны. */
  alternatives: string;
  /** Первая песочница миссии, которая открывается в Space. */
  labId: string | undefined;
};

type ChallengeBase = { caseId: string; debrief: ChallengeDebrief };

type TradeoffChallenge = ChallengeBase & {
  kind: typeof ChallengeKind.TRADEOFF;
  options: ChallengeOption[];
};

type OrderChallenge = ChallengeBase & {
  kind: typeof ChallengeKind.ORDER;
  /** Шаги в показанном порядке: он никогда не совпадает с верным. */
  steps: ChallengeStep[];
};

export type MissionChallenge = TradeoffChallenge | OrderChallenge;
