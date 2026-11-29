<template>
  <section class="home-highlights" :aria-label="labels.label">
    <dl class="home-highlights__list">
      <div class="home-highlights__item">
        <dt class="home-highlights__caption">{{ labels.yearsCaption }}</dt>
        <dd class="home-highlights__value dq-heading-sm">{{ years }}</dd>
      </div>
      <div class="home-highlights__item">
        <dt class="home-highlights__caption">{{ labels.stackCaption }}</dt>
        <dd class="home-highlights__value dq-heading-sm">{{ labels.stackValue }}</dd>
      </div>
      <div class="home-highlights__item">
        <dt class="home-highlights__caption">{{ labels.casesCaption }}</dt>
        <dd class="home-highlights__value dq-heading-sm">{{ caseCount }}</dd>
      </div>
    </dl>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { HomeHighlightsProps } from './HomeHighlights.types.ts';

/** Быстрая полоса под героем: цифры, которые рекрутер смотрит первыми; значения из контента. */
const { years, caseCount } = defineProps<HomeHighlightsProps>();

const { t } = useI18n();

const labels = computed(() => ({
  label: t('home.highlights.label'),
  yearsCaption: t('home.highlights.yearsCaption'),
  stackCaption: t('home.highlights.stackCaption'),
  stackValue: t('home.highlights.stackValue'),
  casesCaption: t('home.highlights.casesCaption'),
}));
</script>

<style scoped src="./HomeHighlights.css" />
