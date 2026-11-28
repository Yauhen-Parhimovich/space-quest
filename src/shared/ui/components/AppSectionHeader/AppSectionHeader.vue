<template>
  <header class="app-section-header">
    <div class="app-section-header__text">
      <p v-if="eyebrow" class="dq-eyebrow">{{ eyebrow }}</p>
      <component :is="headingTag" :id="headingId" class="app-section-header__title dq-heading-sm">
        {{ title }}
      </component>
      <p v-if="lead" class="app-section-header__lead dq-lead">{{ lead }}</p>
    </div>
    <div v-if="slots.action" class="app-section-header__action"><slot name="action" /></div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { AppSectionHeaderProps, AppSectionHeaderSlots } from './AppSectionHeader.types.ts';

/** Section heading: the semantic `level` follows the page outline, the look stays the same. */
const { title, eyebrow, lead, level = 2, headingId } = defineProps<AppSectionHeaderProps>();

const slots = defineSlots<AppSectionHeaderSlots>();

const headingTag = computed(() => `h${level}`);
</script>

<style scoped src="./AppSectionHeader.css" />
