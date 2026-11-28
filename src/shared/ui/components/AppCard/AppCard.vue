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

<style scoped src="./AppCard.css"></style>
