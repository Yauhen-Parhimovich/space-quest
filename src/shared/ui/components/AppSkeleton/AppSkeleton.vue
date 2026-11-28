<template>
  <span :class="classes" aria-hidden="true">
    <span
      v-for="line in lineCount"
      :key="line"
      class="app-skeleton__item"
      :style="getItemStyle(line)"
    />
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { SkeletonShape } from '@shared/ui/model';

/**
 * Loading placeholder. Hidden from assistive tech: mark the loading region with
 * `aria-busy="true"` and announce completion there.
 */
const {
  shape = SkeletonShape.TEXT,
  lines = 1,
  width,
  height,
} = defineProps<{
  shape?: SkeletonShape;
  /** Number of text lines; the last one is shorter. Ignored for other shapes. */
  lines?: number;
  /** Any CSS length, e.g. `240px` or `60%`. */
  width?: string;
  height?: string;
}>();

const classes = computed(() => ['app-skeleton', `app-skeleton--${shape}`]);
const lineCount = computed(() => (shape === SkeletonShape.TEXT ? Math.max(1, lines) : 1));

function getItemStyle(line: number): Record<string, string> {
  const isShortLine = lineCount.value > 1 && line === lineCount.value;
  const itemWidth = isShortLine ? '60%' : width;
  return {
    ...(itemWidth === undefined ? {} : { width: itemWidth }),
    ...(height === undefined ? {} : { height }),
  };
}
</script>

<style scoped>
.app-skeleton {
  display: flex;
  flex-direction: column;
  gap: var(--dq-space-2);
}

.app-skeleton__item {
  display: block;
  width: 100%;
  background: linear-gradient(
    90deg,
    var(--dq-color-surface-elevated) 25%,
    var(--dq-color-surface-raised) 50%,
    var(--dq-color-surface-elevated) 75%
  );
  background-size: 200% 100%;
  border-radius: var(--dq-radius-xs);
  animation: app-skeleton-shimmer 1.4s var(--dq-motion-easing-linear) infinite;
}

.app-skeleton--text .app-skeleton__item {
  height: 0.9em;
}

.app-skeleton--block .app-skeleton__item {
  height: 120px;
  border-radius: var(--dq-radius-lg);
}

.app-skeleton--circle .app-skeleton__item {
  width: 48px;
  height: 48px;
  border-radius: var(--dq-radius-circle);
}

@media (prefers-reduced-motion: reduce) {
  .app-skeleton__item {
    animation: none;
  }
}

@keyframes app-skeleton-shimmer {
  from {
    background-position: 100% 0;
  }

  to {
    background-position: -100% 0;
  }
}
</style>
