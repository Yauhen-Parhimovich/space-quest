import { computed, shallowRef, watch } from 'vue';
import type { ShallowRef } from 'vue';

import { buildJournalSummary } from '../journal';
import { useJournalStats } from './useJournalStats.ts';
import type { ExplorerRank } from '../journal';

/** Новый ранг, о котором ещё не сообщили; `close` убирает сообщение. */
type RankMilestone = {
  milestone: Readonly<ShallowRef<ExplorerRank | undefined>>;
  close: () => void;
};

/**
 * Вехи исследования — смена ранга (10.S5). Сообщается только рост во время визита: сохранённый
 * прогресс при загрузке — не веха, а сброс убирает и непрочитанное сообщение.
 */
export function useRankMilestone(): RankMilestone {
  const stats = useJournalStats();
  const summary = computed(() => buildJournalSummary(stats.value));
  const milestone = shallowRef<ExplorerRank | undefined>();
  let lastPercent = summary.value.percent;

  function handleRankChange(rank: ExplorerRank): void {
    const { percent } = summary.value;
    milestone.value = percent > lastPercent ? rank : undefined;
    lastPercent = percent;
  }

  function close(): void {
    milestone.value = undefined;
  }

  watch(() => summary.value.rank, handleRankChange);

  return { milestone, close };
}
