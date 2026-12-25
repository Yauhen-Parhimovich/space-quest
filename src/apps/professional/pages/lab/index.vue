<template>
  <div v-if="content" class="lab-page">
    <header class="lab-page__head">
      <p class="dq-eyebrow">{{ labels.eyebrow }}</p>
      <h1 class="dq-heading-lg">
        {{ labels.title }}
        <span class="lab-page__accent">{{ labels.titleAccent }}</span>
      </h1>
      <p class="dq-lead lab-page__lead">{{ labels.lead }}</p>
    </header>

    <section class="lab-page__section" :aria-labelledby="sections.catalogue.headingId">
      <app-section-header v-bind="sections.catalogue">
        <template #action>
          <p class="dq-meta">{{ countLabel }}</p>
        </template>
      </app-section-header>
      <ul class="lab-page__list" role="list">
        <lab-entry-tile v-for="item in entries" :key="item.id" :item="item" />
      </ul>
      <p class="lab-page__note dq-body-sm">{{ labels.note }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { LabEntryTile } from '~/components';
import { useContentBundle, usePageSeo } from '~/composables';
import { buildLabEntries } from '~/model';
import { computed } from 'vue';

import { AppSectionHeader } from '@shared/ui';

const { t } = useI18n();
const { data: content } = await useContentBundle();

const labels = computed(() => ({
  eyebrow: t('lab.eyebrow'),
  title: t('lab.title'),
  titleAccent: t('lab.titleAccent'),
  lead: t('lab.lead'),
  note: t('lab.catalogue.note'),
}));
const sections = computed(() => ({
  catalogue: {
    headingId: 'lab-catalogue-title',
    eyebrow: t('lab.catalogue.eyebrow'),
    title: t('lab.catalogue.title'),
  },
}));
// Только работающие песочницы: запланированные эксперименты публично не показываются.
const entries = computed(() =>
  buildLabEntries(content.value?.caseStudies ?? [], content.value?.labs ?? []),
);
const countLabel = computed(() =>
  t('lab.catalogue.count', { count: entries.value.length }, entries.value.length),
);

usePageSeo(
  () => t('nav.lab'),
  () => t('lab.lead'),
);
</script>

<style scoped src="./index.css" />
