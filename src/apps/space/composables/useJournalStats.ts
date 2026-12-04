import { computed } from 'vue';
import type { ComputedRef } from 'vue';

import { LabTrack, SectorId } from '@modules/content';

import { buildChallenge } from '../challenge';
import { DEEP_SPACE_SCAN_ID } from '../flight';
import { EchoFragment, JournalMetric } from '../journal';
import { findLabDemo } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import { useSpaceContext } from './useSpaceContext.ts';
import type { JournalStats, MetricCount } from '../journal';

/**
 * Счётчики журнала из событий прогресса и состава контента. Засчитываются только события,
 * соответствующие существующему контенту, поэтому устаревшие ID не завышают процент.
 */
export function useJournalStats(): ComputedRef<JournalStats> {
  const { content } = useSpaceContext();
  const progress = useProgressStore();

  /** Эксперименты, которые можно запустить, — только они засчитываются в прогресс. */
  const playableLabs = content.labs.filter((lab) => findLabDemo(lab.id) !== undefined);
  const systemIds = content.sectors
    .filter((sector) => sector.id !== SectorId.ECHO)
    .map((sector) => sector.id);
  const challengeCases = content.caseStudies.filter(
    (study) => buildChallenge(content, study.id) !== undefined,
  );

  function countIds(type: ProgressEventType, ids: string[]): MetricCount {
    return {
      done: ids.filter((id) => progress.checkRecorded(type, id)).length,
      total: ids.length,
    };
  }

  function countLabs(track?: LabTrack): MetricCount {
    const labs = playableLabs.filter((lab) => track === undefined || lab.track === track);
    return countIds(
      ProgressEventType.LAB_EXPERIMENT,
      labs.map((lab) => lab.id),
    );
  }

  function countOpenEnded(type: ProgressEventType): MetricCount {
    return { done: progress.countEvents(type), total: 0 };
  }

  return computed(() => ({
    [JournalMetric.SECTORS]: countIds(
      ProgressEventType.SECTOR_VISIT,
      content.sectors.map((sector) => sector.id),
    ),
    [JournalMetric.SYSTEMS]: countIds(ProgressEventType.SECTOR_VISIT, systemIds),
    [JournalMetric.CASES]: countIds(
      ProgressEventType.CASE_INSPECTED,
      content.caseStudies.map((study) => study.id),
    ),
    [JournalMetric.CHALLENGES]: countIds(
      ProgressEventType.CHALLENGE_PASSED,
      challengeCases.map((study) => study.id),
    ),
    [JournalMetric.EXPERIMENTS]: countLabs(),
    [JournalMetric.ENGINEERING_EXPERIMENTS]: countLabs(LabTrack.ENGINEERING),
    [JournalMetric.CREATIVE_EXPERIMENTS]: countLabs(LabTrack.CREATIVE),
    [JournalMetric.SCANS]: countOpenEnded(ProgressEventType.SCAN),
    [JournalMetric.DEEP_SPACE_SCANS]: countIds(ProgressEventType.SCAN, [DEEP_SPACE_SCAN_ID]),
    [JournalMetric.FLIGHTS]: countOpenEnded(ProgressEventType.FLIGHT_COMPLETED),
    [JournalMetric.ECHO]: countIds(ProgressEventType.SECRET_FOUND, Object.values(EchoFragment)),
  }));
}
