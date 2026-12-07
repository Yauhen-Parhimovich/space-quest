<template>
  <div class="hud-notice" role="status">
    <div v-if="view" class="hud-notice__panel">
      <span class="hud-notice__mark" aria-hidden="true">!</span>
      <div class="hud-notice__body">
        <p class="hud-notice__title">{{ view.title }}</p>
        <p class="hud-notice__text">{{ view.text }}</p>
      </div>
      <button v-if="view.hasRetry" class="hud-notice__retry" type="button" @click="handleRetry">
        {{ labels.retry }}
      </button>
      <button
        class="hud-notice__close"
        type="button"
        :aria-label="labels.close"
        @click="handleClose"
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue';

import { useSpaceContext } from '../composables';
import { SceneNotice, useSceneNoticeStore } from '../scene';

/**
 * Уведомление о состоянии сцены (9.D3): сверху по центру, `role=status` (не alert) — область
 * в DOM всегда, меняется только содержимое. Закрывается само через 8 с, по Esc или кнопкой;
 * у ошибки фона есть «Повторить».
 */
const { texts } = useSpaceContext();
const notices = useSceneNoticeStore();

/** Сколько уведомление висит, если его не закрыли. */
const lifetimeMs = 8000;
let timer: ReturnType<typeof setTimeout> | undefined;

const labels = computed(() => ({
  retry: texts.sceneState.retry,
  close: texts.sceneState.close,
}));

const view = computed(() => {
  const current = notices.notice;
  return current === undefined
    ? current
    : {
        ...texts.sceneState.notices[current],
        hasRetry: current === SceneNotice.BACKDROP_FAILED,
      };
});

function stopTimer(): void {
  if (timer !== undefined) {
    clearTimeout(timer);
    timer = undefined;
  }
}

function handleClose(): void {
  notices.dismiss();
}

function handleRetry(): void {
  notices.requestRetry();
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    notices.dismiss();
  }
}

/** Пока уведомление видно — таймер и Esc; без него слушателей нет. */
function handleNoticeChange(): void {
  stopTimer();
  document.removeEventListener('keydown', handleKeydown);
  if (notices.notice !== undefined) {
    timer = setTimeout(handleClose, lifetimeMs);
    document.addEventListener('keydown', handleKeydown);
  }
}

watch(() => notices.notice, handleNoticeChange);

onBeforeUnmount(() => {
  stopTimer();
  document.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped src="./HudNotice.css" />
