import type { ExplorerRank, MilestoneId } from './journal.enums.ts';

/** Счётчики прогресса и размеры контента, из которых считаются ранг, процент и вехи. */
export type JournalStats = {
  visitedSectors: number;
  totalSectors: number;
  inspectedCases: number;
  totalCases: number;
  experiments: number;
  totalExperiments: number;
  scans: number;
  secrets: number;
};

export type JournalMilestone = { id: MilestoneId; done: boolean };

export type JournalSummary = {
  /** Процент исследования, целое от 0 до 100. */
  percent: number;
  rank: ExplorerRank;
  milestones: JournalMilestone[];
};
