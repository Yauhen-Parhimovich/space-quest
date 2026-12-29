type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Тип задания миссии (10.S4). */
export const ChallengeKind = {
  /** Выбрать компромисс этой миссии среди чужих. */
  TRADEOFF: 'tradeoff',
  /** Расставить шаги решения по порядку. */
  ORDER: 'order',
} as const;
export type ChallengeKind = ValueOf<typeof ChallengeKind>;
