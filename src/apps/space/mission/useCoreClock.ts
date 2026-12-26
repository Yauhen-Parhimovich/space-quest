import { onBeforeUnmount, onMounted, shallowRef } from 'vue';
import type { ShallowRef } from 'vue';

import { CORE_STATIC_TIME } from './mission.constants.ts';

/**
 * Время голо-ядра в секундах. С анимацией — идёт по кадрам браузера (на скрытой вкладке кадры
 * не приходят); без неё (2D, low, reduced motion) — постоянный статичный кадр.
 */
export function useCoreClock(animated: boolean): ShallowRef<number> {
  const time = shallowRef(CORE_STATIC_TIME);
  let frame = 0;
  let start = 0;

  function handleFrame(now: number): void {
    if (start === 0) {
      start = now;
    }
    time.value = (now - start) / 1000;
    frame = requestAnimationFrame(handleFrame);
  }

  onMounted(() => {
    if (animated) {
      frame = requestAnimationFrame(handleFrame);
    }
  });

  onBeforeUnmount(() => {
    cancelAnimationFrame(frame);
  });

  return time;
}
