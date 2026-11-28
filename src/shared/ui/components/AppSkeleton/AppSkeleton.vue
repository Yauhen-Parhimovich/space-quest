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

<style scoped src="./AppSkeleton.css"></style>
