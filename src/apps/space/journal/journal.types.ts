import type {
  AchievementId,
  EchoFragment,
  ExplorerRank,
  JournalMetric,
  RankStepState,
} from './journal.enums.ts';

/** Сколько сделано и сколько всего; `total` 0 — у счётчика нет верхней границы (сканы, вылеты). */
export type MetricCount = { done: number; total: number };

/** Счётчики прогресса по всем метрикам журнала. */
export type JournalStats = Record<JournalMetric, MetricCount>;

/**
 * Порог условия: число, «всё» (только для метрик с `total` > 0) или «хотя бы одно, если есть»
 * (пустой трек контента не блокирует условие).
 */
type MetricThreshold = number | 'all' | 'any';

export type AchievementCondition = { metric: JournalMetric; min: MetricThreshold };

/** Строка таблицы достижений: все условия должны выполниться. */
export type AchievementRule = {
  id: AchievementId;
  requires: AchievementCondition[];
  /** Скрытое показывается как «???» до открытия. */
  hidden: boolean;
};

/** Фрагмент ECHO, который выдаётся сам, как только выполнены все условия. */
export type EchoFragmentRule = { fragment: EchoFragment; requires: AchievementCondition[] };

export type RankThreshold = { rank: ExplorerRank; from: number };

/** Ступень лестницы рангов в журнале: порог и положение относительно текущего ранга. */
export type RankStep = RankThreshold & { state: RankStepState };

export type ProgressWeight = { metric: JournalMetric; weight: number };

export type JournalAchievement = { id: AchievementId; done: boolean; hidden: boolean };

export type JournalSummary = {
  /** Процент исследования, целое 0…100; 100 — только при полном прохождении. */
  percent: number;
  rank: ExplorerRank;
  achievements: JournalAchievement[];
};
