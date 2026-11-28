<template>
  <span class="app-copy-button">
    <app-button :variant="ButtonVariant.QUIET" :size="ButtonSize.SM" @click="handleCopy">
      <span aria-hidden="true">{{ glyph }}</span>
      {{ buttonLabel }}
    </app-button>
    <span class="dq-visually-hidden" role="status">{{ announcement }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef } from 'vue';

import { ButtonSize, ButtonVariant, CopyStatus } from '@shared/ui/model';

import AppButton from '../AppButton/AppButton.vue';

const {
  value,
  label = 'Скопировать',
  copiedLabel = 'Скопировано',
  failedLabel = 'Не удалось скопировать',
  resetAfter = 2000,
} = defineProps<{
  /** Text placed on the clipboard. */
  value: string;
  label?: string;
  copiedLabel?: string;
  failedLabel?: string;
  /** Milliseconds before the button returns to its idle label. */
  resetAfter?: number;
}>();

const emit = defineEmits<{ copied: []; failed: [error: unknown] }>();

const status = shallowRef<CopyStatus>(CopyStatus.IDLE);
let resetTimer: ReturnType<typeof setTimeout> | undefined;

const glyph = computed(() => (status.value === CopyStatus.COPIED ? '✓' : '⧉'));

const buttonLabel = computed(() => (status.value === CopyStatus.COPIED ? copiedLabel : label));

const announcement = computed(() => {
  if (status.value === CopyStatus.COPIED) {
    return copiedLabel;
  }
  return status.value === CopyStatus.FAILED ? failedLabel : '';
});

function scheduleReset(): void {
  clearTimeout(resetTimer);
  resetTimer = setTimeout(() => {
    status.value = CopyStatus.IDLE;
  }, resetAfter);
}

async function handleCopy(): Promise<void> {
  try {
    await navigator.clipboard.writeText(value);
    status.value = CopyStatus.COPIED;
    emit('copied');
  } catch (error) {
    status.value = CopyStatus.FAILED;
    emit('failed', error);
  }
  scheduleReset();
}

onBeforeUnmount(() => clearTimeout(resetTimer));
</script>

<style scoped>
.app-copy-button {
  display: inline-flex;
}
</style>
