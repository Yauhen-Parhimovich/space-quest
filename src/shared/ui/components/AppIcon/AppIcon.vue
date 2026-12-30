<template>
  <svg :class="classes" :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true">
    <path :d="path" />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { FILLED_ICONS, ICON_PATHS } from './AppIcon.constants.ts';
import type { AppIconProps } from './AppIcon.types.ts';

/**
 * Иконка своего набора: цвет берёт из `currentColor`. Всегда декоративная — доступное имя даёт
 * подпись рядом или `aria-label` кнопки.
 */
const { name, size = 24 } = defineProps<AppIconProps>();

const path = computed(() => ICON_PATHS[name]);
const classes = computed(() => ['app-icon', { 'app-icon--filled': FILLED_ICONS.has(name) }]);
</script>

<style scoped src="./AppIcon.css" />
