<template>
  <section class="home-section" :aria-labelledby="headingId">
    <app-section-header :heading-id="headingId" :eyebrow="eyebrow" :title="title" :lead="lead">
      <template #action>
        <text-link :to="moreTo">{{ moreLabel }} <span aria-hidden="true">↗</span></text-link>
      </template>
    </app-section-header>
    <slot />
  </section>
</template>

<script setup lang="ts">
import { TextLink } from '~/components/TextLink';

import { AppSectionHeader } from '@shared/ui';

/** Home page block: a section header with a "see more" link to the full section, then content. */
const {
  headingId,
  eyebrow,
  title,
  lead = '',
  moreTo,
  moreLabel,
} = defineProps<{
  headingId: string;
  eyebrow: string;
  title: string;
  lead?: string;
  /** Localized path of the full section. */
  moreTo: string;
  moreLabel: string;
}>();

defineSlots<{ default(): unknown }>();
</script>

<style scoped>
.home-section {
  display: grid;
  gap: var(--dq-space-6);
}
</style>
