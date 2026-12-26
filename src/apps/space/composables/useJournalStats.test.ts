import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from 'vue';

import { loadContentBundle, Locale } from '@modules/content';
import type { ContentBundle } from '@modules/content';

import { DEEP_SPACE_SCAN_ID } from '../flight';
import { buildJournalSummary, EchoFragment, getEarnedFragments, JournalMetric } from '../journal';
import { SPACE_TEXTS_RU } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import { useJournalStats } from './useJournalStats.ts';
import { spaceContextKey } from './useSpaceContext.ts';
import type { JournalStats } from '../journal';

/** Счётчики журнала на настоящем контенте, когда записано всё, что можно записать. */
function getCompletedStats(content: ContentBundle): JournalStats {
  const progress = useProgressStore();
  function record(type: ProgressEventType, ids: string[]): void {
    for (const id of ids) {
      progress.recordEvent(type, id);
    }
  }
  const caseIds = content.caseStudies.map((study) => study.id);
  record(
    ProgressEventType.SECTOR_VISIT,
    content.sectors.map((sector) => sector.id),
  );
  record(ProgressEventType.CASE_INSPECTED, caseIds);
  record(ProgressEventType.CHALLENGE_PASSED, caseIds);
  record(
    ProgressEventType.LAB_EXPERIMENT,
    content.labs.map((lab) => lab.id),
  );
  record(ProgressEventType.SCAN, [DEEP_SPACE_SCAN_ID]);
  record(ProgressEventType.FLIGHT_COMPLETED, ['ship']);
  record(ProgressEventType.SECRET_FOUND, Object.values(EchoFragment));

  const app = createApp({});
  app.provide(spaceContextKey, {
    locale: Locale.RU,
    content,
    texts: SPACE_TEXTS_RU,
    professionalUrl: '/',
  });
  return app.runWithContext(() => useJournalStats()).value;
}

describe('useJournalStats on the real content', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('lets a full run open every achievement and reach 100%', async () => {
    const stats = getCompletedStats(await loadContentBundle(Locale.RU));
    const summary = buildJournalSummary(stats);
    const closed = summary.achievements.filter((item) => !item.done).map((item) => item.id);

    expect(closed).toEqual([]);
    expect(summary.percent).toBe(100);
  });

  it('earns the four event fragments of the ECHO signal', async () => {
    const stats = getCompletedStats(await loadContentBundle(Locale.RU));

    expect(getEarnedFragments(stats)).toEqual([
      EchoFragment.FIRST,
      EchoFragment.SECOND,
      EchoFragment.THIRD,
      EchoFragment.FOURTH,
    ]);
  });

  it('counts every mission placed on a station, the same set as the station marks', async () => {
    const content = await loadContentBundle(Locale.RU);
    const stats = getCompletedStats(content);
    const placed = content.sectors.flatMap((sector) =>
      content.caseStudies.filter((study) => study.explore.sectorId === sector.id),
    );

    expect(stats[JournalMetric.CASES].total).toBe(placed.length);
    expect(stats[JournalMetric.CASES].total).toBe(content.caseStudies.length);
  });
});
