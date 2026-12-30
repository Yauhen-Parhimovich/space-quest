<template>
  <section class="home-section" :aria-labelledby="headingId">
    <app-section-header :heading-id="headingId" :eyebrow="eyebrow" :title="title" :lead="lead">
      <template #action>
        <text-link standalone :to="moreTo"
          >{{ moreLabel }} <span aria-hidden="true">→</span></text-link
        >
      </template>
    </app-section-header>
    <slot />
  </section>
</template>

<script setup lang="ts">
import { TextLink } from '~/components/TextLink';

import { AppSectionHeader } from '@shared/ui';

import type { HomeSectionProps, HomeSectionSlots } from './HomeSection.types.ts';

/** Блок главной: заголовок раздела со ссылкой «подробнее» на полный раздел, затем контент. */
const { headingId, eyebrow, title, lead = '', moreTo, moreLabel } = defineProps<HomeSectionProps>();

defineSlots<HomeSectionSlots>();
</script>

<style scoped src="./HomeSection.css" />
