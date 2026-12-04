import { computed, onBeforeUnmount, onMounted, watch } from 'vue';

import { useJournalStats } from '../composables';
import { buildJournalSummary } from '../journal';
import { ProgressEventType, useProgressStore } from '../progress';
import { getUnlockCue } from './audio.utils.ts';
import { useSoundStore } from './useSoundStore.ts';
import type { UnlockCounts } from './audio.types.ts';

/** Жесты, которые считаются явным действием для запуска звука после перезагрузки. */
const gestureEvents = ['pointerdown', 'keydown'] as const;

/**
 * Звук корня приложения: вехи и фрагменты ECHO звучат, на каком бы экране они ни открылись.
 * Если звук был включён в прошлый визит, он запускается только по первому жесту пользователя —
 * браузер и GDD §8 не дают стартовать без действия.
 */
export function useSpaceAudio(): void {
  const sound = useSoundStore();
  const progress = useProgressStore();
  const stats = useJournalStats();

  const unlocks = computed<UnlockCounts>(() => ({
    achievements: buildJournalSummary(stats.value).achievements.filter((item) => item.done).length,
    fragments: progress.countEvents(ProgressEventType.SECRET_FOUND),
  }));

  function handleUnlocks(next: UnlockCounts, previous: UnlockCounts): void {
    const cue = getUnlockCue(previous, next);
    if (cue !== undefined) {
      sound.play(cue);
    }
  }

  function removeGestureListeners(): void {
    for (const type of gestureEvents) {
      globalThis.removeEventListener(type, handleGesture, true);
    }
  }

  function handleGesture(): void {
    removeGestureListeners();
    void sound.activate();
  }

  watch(unlocks, handleUnlocks);

  onMounted(() => {
    if (!sound.enabled) {
      return;
    }
    for (const type of gestureEvents) {
      globalThis.addEventListener(type, handleGesture, true);
    }
  });

  onBeforeUnmount(removeGestureListeners);
}
