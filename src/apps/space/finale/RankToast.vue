<template>
  <div :class="view.classes">
    <span class="rank-toast__mark" aria-hidden="true">◆</span>
    <div class="rank-toast__body">
      <p class="rank-toast__title">{{ view.title }}</p>
      <p class="rank-toast__text">{{ view.text }}</p>
    </div>
    <router-link v-if="isComplete" class="rank-toast__open" :to="FINALE_PATH" @click="handleClose">
      {{ labels.open }}
    </router-link>
    <button class="rank-toast__close" type="button" :aria-label="labels.close" @click="handleClose">
      <span aria-hidden="true">×</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue';

import { useSpaceContext } from '../composables';
import { ExplorerRank } from '../journal';
import { FINALE_PATH } from './finale.constants.ts';
import type { RankToastEmits, RankToastProps } from './finale.types.ts';

/**
 * Тост о новом ранге (макет 10.D5). Обычный закрывается сам; последний ранг — это 100%, его тост
 * ведёт к итогу и ждёт посетителя. Живую область (`role=status`) держит оболочка.
 */
const { rank } = defineProps<RankToastProps>();
const emit = defineEmits<RankToastEmits>();

const { texts } = useSpaceContext();

/** Сколько висит тост промежуточного ранга, если его не закрыли. */
const lifetimeMs = 8000;
let timer: ReturnType<typeof setTimeout> | undefined;

const labels = computed(() => texts.finale.toast);

const isComplete = computed(() => rank === ExplorerRank.FIFTH);

const view = computed(() => {
  const name = `«${texts.journal.ranks[rank]}»`;
  return {
    title: isComplete.value ? labels.value.completeTitle : `${labels.value.rank}: ${name}`,
    text: isComplete.value ? `${labels.value.rank}: ${name}` : labels.value.next,
    classes: ['rank-toast', { 'rank-toast--complete': isComplete.value }],
  };
});

function handleClose(): void {
  emit('close');
}

onMounted(() => {
  if (!isComplete.value) {
    timer = setTimeout(handleClose, lifetimeMs);
  }
});

onBeforeUnmount(() => {
  clearTimeout(timer);
});
</script>

<style scoped src="./RankToast.css" />
