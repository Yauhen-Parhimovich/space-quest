import { computed, toValue } from 'vue';
import type { ComputedRef, MaybeRefOrGetter } from 'vue';

import { buildChallenge, findNextChallenge, getChallengeSeed } from '../challenge';
import { JournalMetric } from '../journal';
import { getMissionPath } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import { useJournalStats } from './useJournalStats.ts';
import { useSpaceContext } from './useSpaceContext.ts';
import type { MissionChallenge } from '../challenge';

type MissionChallengeState = {
  /** Челлендж миссии; нет компромиссов или чужих вариантов — нет и челленджа. */
  challenge: ComputedRef<MissionChallenge | undefined>;
  passed: ComputedRef<boolean>;
  /** «✓ Челлендж пройден · 1 из 7» — надзаголовок панели с разбором. */
  passedEyebrow: ComputedRef<string>;
  /** Куда ведёт «Следующая миссия»; все челленджи пройдены — пустая строка. */
  nextPath: ComputedRef<string>;
  passChallenge: () => void;
};

/** Челлендж миссии и его место в прогрессе: пройден ли, сколько всего и какой следующий. */
export function useMissionChallenge(missionId: MaybeRefOrGetter<string>): MissionChallengeState {
  const { content, texts } = useSpaceContext();
  const progress = useProgressStore();
  const stats = useJournalStats();
  const seed = getChallengeSeed();

  function checkPassed(caseId: string): boolean {
    return progress.checkRecorded(ProgressEventType.CHALLENGE_PASSED, caseId);
  }

  const challenge = computed(() => buildChallenge(content, toValue(missionId), seed));
  const passed = computed(() => checkPassed(toValue(missionId)));

  const passedEyebrow = computed(() => {
    const { passedTag, of } = texts.mission.challenge;
    const { done, total } = stats.value[JournalMetric.CHALLENGES];
    return `✓ ${passedTag} · ${done} ${of} ${total}`;
  });

  const nextPath = computed(() => {
    const next = findNextChallenge(content, toValue(missionId), checkPassed);
    return next === undefined ? '' : getMissionPath(next);
  });

  function passChallenge(): void {
    if (challenge.value) {
      progress.recordEvent(ProgressEventType.CHALLENGE_PASSED, challenge.value.caseId);
    }
  }

  return { challenge, passed, passedEyebrow, nextPath, passChallenge };
}
