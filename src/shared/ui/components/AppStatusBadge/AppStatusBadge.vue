<template>
  <span :class="classes">
    <span class="app-status-badge__dot" aria-hidden="true" />
    <slot />
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { Tone } from '@shared/ui/model';

import type { AppStatusBadgeProps, AppStatusBadgeSlots } from './AppStatusBadge.types.ts';

/**
 * Статус материала (`DEMO`, `SYNTHETIC`, `PLANNED`, …). Смысл несёт текст; цвет точки лишь
 * дублирует его, поэтому бейдж никогда не полагается только на цвет.
 */
const { tone = Tone.NEUTRAL } = defineProps<AppStatusBadgeProps>();

defineSlots<AppStatusBadgeSlots>();

const classes = computed(() => ['app-status-badge', `app-status-badge--${tone}`]);
</script>

<style scoped src="./AppStatusBadge.css" />
