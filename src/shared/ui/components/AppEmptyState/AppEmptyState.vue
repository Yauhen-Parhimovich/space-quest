<template>
  <div class="app-empty-state">
    <div v-if="slots.icon" class="app-empty-state__icon" aria-hidden="true">
      <slot name="icon" />
    </div>
    <p class="app-empty-state__title dq-subtitle">{{ title }}</p>
    <p v-if="description" class="app-empty-state__description dq-body-sm">{{ description }}</p>
    <div v-if="slots.action" class="app-empty-state__action"><slot name="action" /></div>
  </div>
</template>

<script setup lang="ts">
import type { AppEmptyStateProps, AppEmptyStateSlots } from './AppEmptyState.types.ts';

/**
 * Пока нечего показать (пустой результат фильтра, запланированный раздел). Через `action` даёт
 * путь дальше.
 */
const { title, description } = defineProps<AppEmptyStateProps>();

const slots = defineSlots<AppEmptyStateSlots>();
</script>

<style scoped src="./AppEmptyState.css" />
