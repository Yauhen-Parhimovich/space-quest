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

import type { AppSkeletonProps } from './AppSkeleton.types.ts';

/**
 * Заглушка загрузки. Скрыта от вспомогательных технологий: пометьте загружаемую область
 * `aria-busy="true"` и озвучьте завершение там.
 */
const { shape = SkeletonShape.TEXT, lines = 1, width, height } = defineProps<AppSkeletonProps>();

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

<style scoped src="./AppSkeleton.css" />
