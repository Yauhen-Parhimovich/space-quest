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

import type { HeadingLevel } from '@shared/ui/model';

/** Section heading: the semantic `level` follows the page outline, the look stays the same. */
const {
  title,
  eyebrow,
  lead,
  level = 2,
  headingId,
} = defineProps<{
  title: string;
  eyebrow?: string;
  lead?: string;
  level?: HeadingLevel;
  /** Lets the section reference its heading: `<section :aria-labelledby="headingId">`. */
  headingId?: string;
}>();

const slots = defineSlots<{ action?(): unknown }>();

const headingTag = computed(() => `h${level}`);
</script>

<style scoped src="./AppSectionHeader.css"></style>
