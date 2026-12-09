/** Закрытые наборы значений журнала исследователя (const-object enum). */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/**
 * Ранги исследователя (GDD §4). ID нейтральные: названия живут только в `spaceTexts`, прогресс
 * ранг не хранит — переименование не требует миграции.
 */
export const ExplorerRank = {
  FIRST: 'rank-1',
  SECOND: 'rank-2',
  THIRD: 'rank-3',
  FOURTH: 'rank-4',
  FIFTH: 'rank-5',
} as const;
export type ExplorerRank = ValueOf<typeof ExplorerRank>;

/** Положение ранга на лестнице относительно текущего: пройден, текущий, впереди. */
export const RankStepState = {
  PASSED: 'passed',
  CURRENT: 'current',
  AHEAD: 'ahead',
} as const;
export type RankStepState = ValueOf<typeof RankStepState>;

/** Достижения (GDD §5); вычисляются из событий прогресса и отдельно не хранятся. */
export const AchievementId = {
  FIRST_CONTACT: 'first-contact',
  ENGINEERING_EYE: 'engineering-eye',
  EXPERIMENTER: 'experimenter',
  EXPLORER: 'explorer',
  SCANNER: 'scanner',
  ECHO_IN_VOID: 'echo-in-void',
  CARTOGRAPHER: 'cartographer',
  ARCHIVIST: 'archivist',
  TRADEOFF: 'tradeoff',
  FULL_LAB: 'full-lab',
  PILOT: 'pilot',
  ECHO_COMPLETE: 'echo-complete',
} as const;
export type AchievementId = ValueOf<typeof AchievementId>;

/** Счётчики, из которых считаются процент, ранг и условия достижений. */
export const JournalMetric = {
  SECTORS: 'sectors',
  /** Системы маршрута — все секторы, кроме ECHO (GDD §6, фрагмент echo-2). */
  SYSTEMS: 'systems',
  CASES: 'cases',
  CHALLENGES: 'challenges',
  EXPERIMENTS: 'experiments',
  ENGINEERING_EXPERIMENTS: 'engineeringExperiments',
  CREATIVE_EXPERIMENTS: 'creativeExperiments',
  SCANS: 'scans',
  /** Скан глубокого космоса у края карты (GDD §6, фрагмент echo-1). */
  DEEP_SPACE_SCANS: 'deepSpaceScans',
  FLIGHTS: 'flights',
  ECHO: 'echo',
} as const;
export type JournalMetric = ValueOf<typeof JournalMetric>;

/** Фрагменты сигнала ECHO (GDD §6); ID стабильны, смысл задают тексты. */
export const EchoFragment = {
  FIRST: 'echo-1',
  SECOND: 'echo-2',
  THIRD: 'echo-3',
  FOURTH: 'echo-4',
  FIFTH: 'echo-5',
} as const;
export type EchoFragment = ValueOf<typeof EchoFragment>;
