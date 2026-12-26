import { defineStore } from 'pinia';
import { shallowRef } from 'vue';

import { SceneNotice } from './scene.enums.ts';

/**
 * Уведомление о состоянии сцены для HUD (9.D3): одно за раз, показывает его `HudNotice` вверху
 * по центру. «Повторить» не вызывает загрузку сам — он увеличивает `retryRequest`, а фон экрана,
 * который не загрузился, следит за счётчиком и пробует ещё раз.
 */
export const useSceneNoticeStore = defineStore('space-scene-notice', () => {
  const notice = shallowRef<SceneNotice | undefined>();
  const retryRequest = shallowRef(0);

  function show(next: SceneNotice): void {
    notice.value = next;
  }

  function dismiss(): void {
    notice.value = undefined;
  }

  function requestRetry(): void {
    retryRequest.value += 1;
    dismiss();
  }

  /** Уходя с экрана, фон снимает своё уведомление: на новом экране оно ни к чему. */
  function dismissBackdrop(): void {
    if (notice.value === SceneNotice.BACKDROP_FAILED) {
      dismiss();
    }
  }

  return { notice, retryRequest, show, dismiss, requestRetry, dismissBackdrop };
});
