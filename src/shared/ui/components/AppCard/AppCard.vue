<template>
  <component :is="tag" :class="classes">
    <header v-if="slots.header" class="app-card__header"><slot name="header" /></header>
    <div class="app-card__body"><slot /></div>
    <footer v-if="slots.footer" class="app-card__footer"><slot name="footer" /></footer>
  </component>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { CardVariant } from '@shared/ui/model';

/**
 * Content card. For a fully clickable card set `interactive` and put a link with the class
 * `app-card-link` inside: its hit area stretches over the whole card (one tab stop, one name).
 */
const {
  variant = CardVariant.COMPACT,
  tag = 'article',
  interactive = false,
} = defineProps<{
  variant?: CardVariant;
  tag?: 'article' | 'div' | 'li' | 'section';
  interactive?: boolean;
}>();

const slots = defineSlots<{ default(): unknown; header?(): unknown; footer?(): unknown }>();

const classes = computed(() => [
  'app-card',
  `app-card--${variant}`,
  { 'app-card--interactive': interactive },
]);
</script>

<style scoped>
.app-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--dq-space-4);
  padding: var(--dq-space-6);
  color: var(--dq-color-text-base);
  background: var(--dq-color-surface-card);
  border: 1px solid var(--dq-color-line-base);
  border-radius: var(--dq-radius-xl);
  transition:
    transform var(--dq-motion-duration-base) var(--dq-motion-easing-standard),
    border-color var(--dq-motion-duration-base) var(--dq-motion-easing-standard);
}

.app-card--featured {
  justify-content: space-between;
  min-height: 250px;
  overflow: hidden;
  background: linear-gradient(
    135deg,
    var(--dq-color-surface-elevated),
    var(--dq-color-surface-base)
  );
  box-shadow: var(--dq-shadow-lg);
}

.app-card--compact {
  gap: var(--dq-space-3);
  padding: var(--dq-space-5);
  border-radius: var(--dq-radius-lg);
}

.app-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--dq-space-2);
}

.app-card__header,
.app-card__footer {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dq-space-2);
  align-items: center;
}

.app-card--interactive:hover,
.app-card--interactive:focus-within {
  border-color: var(--dq-color-accent-strong);
  transform: translateY(-3px);
}

.app-card--interactive :deep(.app-card-link)::after {
  position: absolute;
  inset: 0;
  content: '';
  border-radius: inherit;
}

.app-card--interactive :deep(.app-card-link:focus-visible) {
  outline: none;
}

.app-card--interactive:has(:deep(.app-card-link:focus-visible)) {
  outline: var(--dq-focus-ring-width) solid var(--dq-color-focus-ring);
  outline-offset: var(--dq-focus-ring-offset);
}
</style>
