<template>
  <div class="app-error-state" role="alert">
    <span class="app-error-state__icon" aria-hidden="true">!</span>
    <div class="app-error-state__text">
      <p class="dq-subtitle">{{ title }}</p>
      <p v-if="description" class="app-error-state__description dq-body-sm">{{ description }}</p>
    </div>
    <app-button
      v-if="retryable"
      :variant="ButtonVariant.SECONDARY"
      :size="ButtonSize.SM"
      @click="handleRetry"
    >
      {{ retryLabel }}
    </app-button>
  </div>
</template>

<script setup lang="ts">
import { ButtonSize, ButtonVariant } from '@shared/ui/model';

import AppButton from '../AppButton/AppButton.vue';

/** A failure the user should know about; announced immediately (`role="alert"`). */
const {
  title = 'Что-то пошло не так',
  description,
  retryable = false,
  retryLabel = 'Повторить',
} = defineProps<{
  title?: string;
  description?: string;
  /** Shows a retry button that emits `retry`. */
  retryable?: boolean;
  retryLabel?: string;
}>();

const emit = defineEmits<{ retry: [] }>();

function handleRetry(): void {
  emit('retry');
}
</script>

<style scoped src="./AppErrorState.css"></style>
