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

export type ChallengeLine = {
  id: string;
  /** Номер строки во фрагменте, с единицы. */
  number: number;
  /** Пустая строка разделяет фрагмент и ответом быть не может. */
  code: string;
  /** Что делает строка: пояснение к ответу. */
  note: string;
  violation: boolean;
};

/** Разбор верного ответа — только данные миссии, новых текстов в нём нет. */
export type ChallengeDebrief = {
  decision: string;
  /** Шаги в верном порядке; пустой список, если челлендж не про порядок. */
  steps: string[];
  /** Найденная строка; нет, если челлендж не про нарушение. */
  violation: ChallengeLine | undefined;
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

type ViolationChallenge = ChallengeBase & {
  kind: typeof ChallengeKind.VIOLATION;
  question: string;
  lines: ChallengeLine[];
};

export type MissionChallenge = TradeoffChallenge | OrderChallenge | ViolationChallenge;
