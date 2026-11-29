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

import type { AppCardProps, AppCardSlots } from './AppCard.types.ts';

/**
 * Карточка контента. Для полностью кликабельной карточки задайте `interactive` и поместите внутрь
 * ссылку с классом `app-card-link`: её область нажатия растягивается на всю карточку (один
 * tab stop, одно имя).
 */
const {
  variant = CardVariant.COMPACT,
  tag = 'article',
  interactive = false,
} = defineProps<AppCardProps>();

const slots = defineSlots<AppCardSlots>();

const classes = computed(() => [
  'app-card',
  `app-card--${variant}`,
  { 'app-card--interactive': interactive },
]);
</script>

<style scoped src="./AppCard.css" />
