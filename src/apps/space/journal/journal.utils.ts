import {
  ACHIEVEMENT_RULES,
  ALL,
  ANY,
  ECHO_FRAGMENT_RULES,
  INCOMPLETE_PERCENT_CAP,
  PROGRESS_WEIGHTS,
  RANK_THRESHOLDS,
} from './journal.constants.ts';
import { ExplorerRank, RankStepState } from './journal.enums.ts';
import type { EchoFragment } from './journal.enums.ts';
import type {
  AchievementCondition,
  JournalAchievement,
  JournalStats,
  JournalSummary,
  MetricCount,
  RankStep,
} from './journal.types.ts';

/** Доля выполненного в диапазоне 0…1; пустой контент даёт 0, избыток обрезается. */
function toShare(count: MetricCount): number {
  return count.total > 0 ? Math.min(1, count.done / count.total) : 0;
}

function checkMetricComplete(count: MetricCount): boolean {
  return count.total > 0 && count.done >= count.total;
}

/** Полное прохождение: каждое направление процента выполнено целиком. */
export function checkExplorationComplete(stats: JournalStats): boolean {
  return PROGRESS_WEIGHTS.every((item) => checkMetricComplete(stats[item.metric]));
}

/**
 * Процент исследования: взвешенная сумма направлений, целое 0…100. Без полного прохождения не
 * выше `INCOMPLETE_PERCENT_CAP`, чтобы округление не давало 100% раньше времени.
 */
export function getExplorationPercent(stats: JournalStats): number {
  if (checkExplorationComplete(stats)) {
    return 100;
  }
  const sum = PROGRESS_WEIGHTS.reduce(
    (total, item) => total + toShare(stats[item.metric]) * item.weight,
    0,
  );
  return Math.min(INCOMPLETE_PERCENT_CAP, Math.round(sum));
}

export function getExplorerRank(percent: number): ExplorerRank {
  return RANK_THRESHOLDS.find((item) => percent >= item.from)?.rank ?? ExplorerRank.FIRST;
}

/** Лестница рангов снизу вверх: ранги ниже текущего пройдены, выше — впереди. */
export function getRankLadder(current: ExplorerRank): RankStep[] {
  const ladder = RANK_THRESHOLDS.toReversed();
  const index = ladder.findIndex((item) => item.rank === current);
  return ladder.map((item, position) => ({
    rank: item.rank,
    from: item.from,
    state: getStepState(position, index),
  }));
}

function getStepState(position: number, current: number): RankStepState {
  if (position === current) {
    return RankStepState.CURRENT;
  }
  return position < current ? RankStepState.PASSED : RankStepState.AHEAD;
}

function checkCondition(stats: JournalStats, condition: AchievementCondition): boolean {
  const count = stats[condition.metric];
  if (condition.min === ALL) {
    return checkMetricComplete(count);
  }
  if (condition.min === ANY) {
    return count.total === 0 || count.done > 0;
  }
  return count.done >= condition.min;
}

function getAchievements(stats: JournalStats): JournalAchievement[] {
  return ACHIEVEMENT_RULES.map((rule) => ({
    id: rule.id,
    done: rule.requires.every((condition) => checkCondition(stats, condition)),
    hidden: rule.hidden,
  }));
}

export function buildJournalSummary(stats: JournalStats): JournalSummary {
  const percent = getExplorationPercent(stats);
  return { percent, rank: getExplorerRank(percent), achievements: getAchievements(stats) };
}

/** Фрагменты ECHO, условия которых уже выполнены, — записанные или ещё нет. */
export function getEarnedFragments(stats: JournalStats): EchoFragment[] {
  return ECHO_FRAGMENT_RULES.filter((rule) =>
    rule.requires.every((condition) => checkCondition(stats, condition)),
  ).map((rule) => rule.fragment);
}
