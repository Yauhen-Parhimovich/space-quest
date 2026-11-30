import { EXPLORER_SECTORS, PROGRESS_WEIGHTS, RANK_THRESHOLDS } from './journal.constants.ts';
import { ExplorerRank, MilestoneId } from './journal.enums.ts';
import type { JournalMilestone, JournalStats, JournalSummary } from './journal.types.ts';

const milestoneChecks: Record<MilestoneId, (stats: JournalStats) => boolean> = {
  [MilestoneId.FIRST_CONTACT]: (stats) => stats.visitedSectors > 0,
  [MilestoneId.ENGINEERING_EYE]: (stats) => stats.inspectedCases > 0,
  [MilestoneId.EXPERIMENTER]: (stats) => stats.experiments > 0,
  [MilestoneId.EXPLORER]: (stats) => stats.visitedSectors >= EXPLORER_SECTORS,
  [MilestoneId.SCANNER]: (stats) => stats.scans > 0,
  [MilestoneId.ECHO_IN_VOID]: (stats) => stats.secrets > 0,
};

/** Доля выполненного в диапазоне 0…1; пустой контент даёт 0, избыток обрезается. */
function toShare(done: number, total: number): number {
  return total > 0 ? Math.min(1, done / total) : 0;
}

/** Процент исследования: взвешенная сумма направлений, целое 0…100. */
export function getExplorationPercent(stats: JournalStats): number {
  const sum =
    toShare(stats.visitedSectors, stats.totalSectors) * PROGRESS_WEIGHTS.sectors +
    toShare(stats.inspectedCases, stats.totalCases) * PROGRESS_WEIGHTS.cases +
    toShare(stats.experiments, stats.totalExperiments) * PROGRESS_WEIGHTS.experiments +
    (stats.secrets > 0 ? PROGRESS_WEIGHTS.secret : 0);
  return Math.min(100, Math.round(sum));
}

export function getExplorerRank(percent: number): ExplorerRank {
  return RANK_THRESHOLDS.find((item) => percent >= item.from)?.rank ?? ExplorerRank.I;
}

function getMilestones(stats: JournalStats): JournalMilestone[] {
  return Object.values(MilestoneId).map((id) => ({ id, done: milestoneChecks[id](stats) }));
}

export function buildJournalSummary(stats: JournalStats): JournalSummary {
  const percent = getExplorationPercent(stats);
  return { percent, rank: getExplorerRank(percent), milestones: getMilestones(stats) };
}
