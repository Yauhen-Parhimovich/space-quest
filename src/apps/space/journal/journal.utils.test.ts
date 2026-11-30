import { describe, expect, it } from 'vitest';

import { ExplorerRank, MilestoneId } from './journal.enums.ts';
import { buildJournalSummary, getExplorationPercent, getExplorerRank } from './journal.utils.ts';
import type { JournalStats } from './journal.types.ts';

const empty: JournalStats = {
  visitedSectors: 0,
  totalSectors: 6,
  inspectedCases: 0,
  totalCases: 6,
  experiments: 0,
  totalExperiments: 8,
  scans: 0,
  secrets: 0,
};

describe('getExplorationPercent', () => {
  it('is zero without progress and for empty content', () => {
    expect(getExplorationPercent(empty)).toBe(0);
    expect(
      getExplorationPercent({ ...empty, totalSectors: 0, totalCases: 0, totalExperiments: 0 }),
    ).toBe(0);
  });

  it('sums weighted shares', () => {
    expect(
      getExplorationPercent({ ...empty, visitedSectors: 3, inspectedCases: 3, experiments: 4 }),
    ).toBe(46);
  });

  it('reaches 100 at full progress and never exceeds it', () => {
    const full = {
      ...empty,
      visitedSectors: 9,
      inspectedCases: 9,
      experiments: 9,
      secrets: 1,
    };
    expect(getExplorationPercent(full)).toBe(100);
  });
});

describe('getExplorerRank', () => {
  it('switches rank on thresholds', () => {
    expect(getExplorerRank(0)).toBe(ExplorerRank.I);
    expect(getExplorerRank(19)).toBe(ExplorerRank.I);
    expect(getExplorerRank(20)).toBe(ExplorerRank.II);
    expect(getExplorerRank(42)).toBe(ExplorerRank.III);
    expect(getExplorerRank(70)).toBe(ExplorerRank.ARCHITECT);
  });
});

describe('buildJournalSummary', () => {
  it('opens milestones by stats', () => {
    const summary = buildJournalSummary({ ...empty, visitedSectors: 3, scans: 1 });
    const done = summary.milestones.filter((item) => item.done).map((item) => item.id);
    expect(done).toEqual([MilestoneId.FIRST_CONTACT, MilestoneId.EXPLORER, MilestoneId.SCANNER]);
  });

  it('lists every milestone once', () => {
    expect(buildJournalSummary(empty).milestones).toHaveLength(Object.keys(MilestoneId).length);
  });
});
