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

<style scoped>
.app-error-state {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dq-space-4);
  align-items: center;
  padding: var(--dq-space-5);
  background: color-mix(in srgb, var(--dq-color-status-danger) 8%, var(--dq-color-bg-base));
  border: 1px solid color-mix(in srgb, var(--dq-color-status-danger) 45%, transparent);
  border-radius: var(--dq-radius-md);
}

.app-error-state__icon {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 32px;
  height: 32px;
  font-weight: var(--dq-font-weight-heavy);
  color: var(--dq-color-status-danger);
  border: 1px solid currentcolor;
  border-radius: var(--dq-radius-circle);
}

.app-error-state__text {
  flex: 1;
  min-width: 200px;
}

.app-error-state__description {
  color: var(--dq-color-text-muted);
}
</style>
