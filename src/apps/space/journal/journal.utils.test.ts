import { describe, expect, it } from 'vitest';

import {
  AchievementId,
  EchoFragment,
  ExplorerRank,
  JournalMetric,
  RankStepState,
} from './journal.enums.ts';
import {
  buildJournalSummary,
  checkExplorationComplete,
  getEarnedFragments,
  getExplorationPercent,
  getExplorerRank,
  getRankLadder,
} from './journal.utils.ts';
import type { JournalStats } from './journal.types.ts';

const empty: JournalStats = {
  [JournalMetric.SECTORS]: { done: 0, total: 6 },
  [JournalMetric.SYSTEMS]: { done: 0, total: 6 },
  [JournalMetric.CASES]: { done: 0, total: 6 },
  [JournalMetric.CHALLENGES]: { done: 0, total: 4 },
  [JournalMetric.EXPERIMENTS]: { done: 0, total: 8 },
  [JournalMetric.ENGINEERING_EXPERIMENTS]: { done: 0, total: 5 },
  [JournalMetric.CREATIVE_EXPERIMENTS]: { done: 0, total: 3 },
  [JournalMetric.SCANS]: { done: 0, total: 0 },
  [JournalMetric.DEEP_SPACE_SCANS]: { done: 0, total: 1 },
  [JournalMetric.FLIGHTS]: { done: 0, total: 0 },
  [JournalMetric.ECHO]: { done: 0, total: 5 },
};

/** Статистика с заданными `done`; `total` берётся из `empty`. */
function withDone(done: Partial<Record<JournalMetric, number>>): JournalStats {
  const stats = { ...empty };
  for (const metric of Object.values(JournalMetric)) {
    stats[metric] = { ...empty[metric], done: done[metric] ?? 0 };
  }
  return stats;
}

const full = withDone({
  [JournalMetric.SECTORS]: 6,
  [JournalMetric.CASES]: 6,
  [JournalMetric.EXPERIMENTS]: 8,
  [JournalMetric.ECHO]: 5,
});

function getDoneIds(stats: JournalStats): AchievementId[] {
  return buildJournalSummary(stats)
    .achievements.filter((item) => item.done)
    .map((item) => item.id);
}

describe('getExplorationPercent', () => {
  it('is zero without progress and for empty content', () => {
    expect(getExplorationPercent(empty)).toBe(0);
    const noContent = { ...empty };
    for (const metric of Object.values(JournalMetric)) {
      noContent[metric] = { done: 0, total: 0 };
    }
    expect(getExplorationPercent(noContent)).toBe(0);
  });

  it('sums weighted shares', () => {
    const stats = withDone({
      [JournalMetric.SECTORS]: 3,
      [JournalMetric.CASES]: 3,
      [JournalMetric.EXPERIMENTS]: 4,
    });
    expect(getExplorationPercent(stats)).toBe(46);
  });

  it('adds echo fragments gradually', () => {
    expect(getExplorationPercent(withDone({ [JournalMetric.ECHO]: 1 }))).toBe(2);
    expect(getExplorationPercent(withDone({ [JournalMetric.ECHO]: 4 }))).toBe(6);
  });

  it('reaches 100 only at full progress', () => {
    expect(checkExplorationComplete(full)).toBe(true);
    expect(getExplorationPercent(full)).toBe(100);
    expect(getExplorationPercent({ ...full, [JournalMetric.ECHO]: { done: 9, total: 5 } })).toBe(
      100,
    );
  });

  it('never rounds an incomplete exploration up to 100', () => {
    const almost = { ...full, [JournalMetric.EXPERIMENTS]: { done: 79, total: 80 } };
    expect(checkExplorationComplete(almost)).toBe(false);
    expect(getExplorationPercent(almost)).toBe(99);
  });
});

describe('getExplorerRank', () => {
  it('switches rank on thresholds', () => {
    expect(getExplorerRank(0)).toBe(ExplorerRank.FIRST);
    expect(getExplorerRank(19)).toBe(ExplorerRank.FIRST);
    expect(getExplorerRank(20)).toBe(ExplorerRank.SECOND);
    expect(getExplorerRank(42)).toBe(ExplorerRank.THIRD);
    expect(getExplorerRank(70)).toBe(ExplorerRank.FOURTH);
    expect(getExplorerRank(99)).toBe(ExplorerRank.FOURTH);
    expect(getExplorerRank(100)).toBe(ExplorerRank.FIFTH);
  });

  it('gives the fifth rank only for full exploration', () => {
    expect(buildJournalSummary(full).rank).toBe(ExplorerRank.FIFTH);
    const noEcho = { ...full, [JournalMetric.ECHO]: { done: 4, total: 5 } };
    expect(buildJournalSummary(noEcho).rank).toBe(ExplorerRank.FOURTH);
  });
});

describe('buildJournalSummary', () => {
  it('lists all twelve achievements once, in table order', () => {
    const ids = buildJournalSummary(empty).achievements.map((item) => item.id);
    expect(ids).toEqual(Object.values(AchievementId));
    expect(ids).toHaveLength(12);
  });

  it('opens early achievements by counts', () => {
    const stats = withDone({ [JournalMetric.SECTORS]: 3, [JournalMetric.SCANS]: 1 });
    expect(getDoneIds(stats)).toEqual([
      AchievementId.FIRST_CONTACT,
      AchievementId.EXPLORER,
      AchievementId.SCANNER,
    ]);
  });

  it('opens "all" achievements only when the metric is complete', () => {
    const stats = withDone({
      [JournalMetric.SECTORS]: 6,
      [JournalMetric.CASES]: 5,
      [JournalMetric.CHALLENGES]: 4,
    });
    const done = getDoneIds(stats);
    expect(done).toContain(AchievementId.CARTOGRAPHER);
    expect(done).toContain(AchievementId.TRADEOFF);
    expect(done).not.toContain(AchievementId.ARCHIVIST);
  });

  it('never opens "all" achievements for empty content', () => {
    const stats = { ...empty, [JournalMetric.CHALLENGES]: { done: 0, total: 0 } };
    expect(getDoneIds(stats)).not.toContain(AchievementId.TRADEOFF);
  });

  it('requires both bays for the full lab', () => {
    const one = withDone({ [JournalMetric.ENGINEERING_EXPERIMENTS]: 2 });
    expect(getDoneIds(one)).not.toContain(AchievementId.FULL_LAB);
    const both = withDone({
      [JournalMetric.ENGINEERING_EXPERIMENTS]: 1,
      [JournalMetric.CREATIVE_EXPERIMENTS]: 1,
    });
    expect(getDoneIds(both)).toContain(AchievementId.FULL_LAB);
  });

  it('does not let an empty bay block the full lab', () => {
    const stats = withDone({ [JournalMetric.ENGINEERING_EXPERIMENTS]: 1 });
    stats[JournalMetric.CREATIVE_EXPERIMENTS] = { done: 0, total: 0 };
    expect(getDoneIds(stats)).toContain(AchievementId.FULL_LAB);
    stats[JournalMetric.ENGINEERING_EXPERIMENTS] = { done: 0, total: 5 };
    expect(getDoneIds(stats)).not.toContain(AchievementId.FULL_LAB);
  });

  it('opens pilot and echo achievements', () => {
    const stats = withDone({ [JournalMetric.FLIGHTS]: 1, [JournalMetric.ECHO]: 5 });
    expect(getDoneIds(stats)).toEqual([
      AchievementId.ECHO_IN_VOID,
      AchievementId.PILOT,
      AchievementId.ECHO_COMPLETE,
    ]);
  });

  it('marks only echo achievements as hidden', () => {
    const hidden = buildJournalSummary(empty)
      .achievements.filter((item) => item.hidden)
      .map((item) => item.id);
    expect(hidden).toEqual([AchievementId.ECHO_IN_VOID, AchievementId.ECHO_COMPLETE]);
  });
});

describe('getEarnedFragments', () => {
  it('выдаёт фрагменты по событиям, но не пятый — его даёт listen', () => {
    expect(getEarnedFragments(empty)).toEqual([]);
    const stats = withDone({
      [JournalMetric.DEEP_SPACE_SCANS]: 1,
      [JournalMetric.SYSTEMS]: 6,
      [JournalMetric.CHALLENGES]: 1,
      [JournalMetric.ENGINEERING_EXPERIMENTS]: 1,
      [JournalMetric.CREATIVE_EXPERIMENTS]: 1,
    });
    expect(getEarnedFragments(stats)).toEqual([
      EchoFragment.FIRST,
      EchoFragment.SECOND,
      EchoFragment.THIRD,
      EchoFragment.FOURTH,
    ]);
  });

  it('требует все системы маршрута и оба отсека станции', () => {
    const stats = withDone({
      [JournalMetric.SYSTEMS]: 5,
      [JournalMetric.ENGINEERING_EXPERIMENTS]: 3,
    });
    expect(getEarnedFragments(stats)).toEqual([]);
  });

  it('выдаёт четвёртый фрагмент, когда творческий отсек пуст', () => {
    const stats = withDone({ [JournalMetric.ENGINEERING_EXPERIMENTS]: 1 });
    stats[JournalMetric.CREATIVE_EXPERIMENTS] = { done: 0, total: 0 };
    expect(getEarnedFragments(stats)).toEqual([EchoFragment.FOURTH]);
  });
});

describe('getRankLadder', () => {
  it('lists the ranks from the lowest and marks them around the current one', () => {
    expect(getRankLadder(ExplorerRank.SECOND)).toEqual([
      { rank: ExplorerRank.FIRST, from: 0, state: RankStepState.PASSED },
      { rank: ExplorerRank.SECOND, from: 20, state: RankStepState.CURRENT },
      { rank: ExplorerRank.THIRD, from: 42, state: RankStepState.AHEAD },
      { rank: ExplorerRank.FOURTH, from: 70, state: RankStepState.AHEAD },
      { rank: ExplorerRank.FIFTH, from: 100, state: RankStepState.AHEAD },
    ]);
  });

  it('leaves nothing ahead on the last rank', () => {
    const states = getRankLadder(ExplorerRank.FIFTH).map((step) => step.state);
    expect(states).toEqual([
      RankStepState.PASSED,
      RankStepState.PASSED,
      RankStepState.PASSED,
      RankStepState.PASSED,
      RankStepState.CURRENT,
    ]);
  });
});
