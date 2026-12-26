import { onBeforeUnmount, shallowRef } from 'vue';

import { LOADING_INDICATOR_DELAY_MS } from './backdrop.constants.ts';
import type { BackdropLoading } from './backdrop.types.ts';

/**
 * Загрузка картинки фона (9.D3): пока грузится — `isLoaded` и `isFailed` сброшены, через
 * `LOADING_INDICATOR_DELAY_MS` поднимается `isSlow` (плашка загрузки); ошибка — `isFailed` и
 * `onFailed`. `retry` — новая попытка (новый `<img>` по `attempt`).
 */
export function useBackdropLoading(onFailed: () => void): BackdropLoading {
  const isLoaded = shallowRef(false);
  const isFailed = shallowRef(false);
  const isSlow = shallowRef(false);
  const attempt = shallowRef(0);
  let slowTimer: ReturnType<typeof setTimeout> | undefined;

  function stopSlowTimer(): void {
    if (slowTimer !== undefined) {
      clearTimeout(slowTimer);
      slowTimer = undefined;
    }
  }

  function start(): void {
    stopSlowTimer();
    isLoaded.value = false;
    isFailed.value = false;
    isSlow.value = false;
    slowTimer = setTimeout(() => {
      isSlow.value = true;
    }, LOADING_INDICATOR_DELAY_MS);
  }

  function handleError(): void {
    stopSlowTimer();
    isFailed.value = true;
    onFailed();
  }

  function load(isShown: boolean): void {
    start();
    if (!isShown) {
      handleError();
    }
  }

  function retry(): void {
    attempt.value += 1;
    start();
  }

  function handleLoad(): void {
    stopSlowTimer();
    isLoaded.value = true;
  }

  onBeforeUnmount(stopSlowTimer);

  return { isLoaded, isFailed, isSlow, attempt, load, retry, handleLoad, handleError };
}
