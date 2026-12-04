import { watch } from 'vue';

import { useJournalStats } from '../composables';
import { getEarnedFragments } from '../journal';
import { ProgressEventType, useProgressStore } from '../progress';
import type { EchoFragment } from '../journal';

/**
 * Выдаёт фрагменты ECHO, условия которых выполнены (GDD §6): состояние вычисляется из событий,
 * а `secret_found` записывается один раз. Подключается один раз в корне приложения, поэтому
 * фрагмент приходит, на каком бы экране ни выполнилось условие, и старый прогресс тоже засчитан.
 */
export function useEchoSignal(): void {
  const stats = useJournalStats();
  const progress = useProgressStore();

  function handleEarned(fragments: EchoFragment[]): void {
    for (const fragment of fragments) {
      progress.recordEvent(ProgressEventType.SECRET_FOUND, fragment);
    }
  }

  watch(() => getEarnedFragments(stats.value), handleEarned, { immediate: true });
}
