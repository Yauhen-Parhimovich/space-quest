<template>
  <div v-if="selected" class="expertise-page">
    <header class="expertise-page__head">
      <p class="dq-eyebrow">{{ labels.eyebrow }}</p>
      <h1 class="dq-heading-lg">
        {{ labels.title }}
        <span class="expertise-page__accent">{{ labels.titleAccent }}</span>
      </h1>
      <p class="dq-lead expertise-page__lead">{{ labels.lead }}</p>
    </header>

    <section class="expertise-page__section" :aria-labelledby="sections.map.headingId">
      <app-section-header v-bind="sections.map" />
      <div class="expertise-page__layout">
        <expertise-map
          v-model="active"
          :areas="mapAreas"
          :label="labels.mapLabel"
          :center="labels.mapCenter"
        />
        <expertise-proof-panel :item="selected" />
      </div>
    </section>

    <section class="expertise-page__section" :aria-labelledby="sections.depth.headingId">
      <app-section-header v-bind="sections.depth" />
      <expertise-depth-legend />
    </section>

    <section class="expertise-page__section" :aria-labelledby="sections.index.headingId">
      <app-section-header v-bind="sections.index" />
      <expertise-index :areas="areas" />
    </section>
  </div>
</template>

<script setup lang="ts">
import {
  ExpertiseDepthLegend,
  ExpertiseIndex,
  ExpertiseMap,
  ExpertiseProofPanel,
} from '~/components';
import { useContentBundle, usePageSeo, useRouteHashModel } from '~/composables';
import { buildExpertiseAreas, getExpertiseArea } from '~/model';
import { computed } from 'vue';

import { AppSectionHeader } from '@shared/ui';

const { t } = useI18n();
const { data: content } = await useContentBundle();

const areas = computed(() => (content.value ? buildExpertiseAreas(content.value) : []));
const mapAreas = computed(() => areas.value.map(({ area }) => area));

// Глубокая ссылка на направление (`/expertise#architecture`); id областей одинаковы в локалях.
const areaIds = areas.value.map(({ area }) => area.id);
const active = useRouteHashModel<string>(areaIds, areaIds[0] ?? '');

const selected = computed(() => getExpertiseArea(areas.value, active.value));

const labels = computed(() => ({
  eyebrow: t('expertise.eyebrow'),
  title: t('expertise.title'),
  titleAccent: t('expertise.titleAccent'),
  lead: t('expertise.lead'),
  mapLabel: t('expertise.map.label'),
  mapCenter: t('expertise.map.center'),
}));
const sections = computed(() => ({
  map: {
    headingId: 'expertise-map-title',
    title: t('expertise.map.title'),
    lead: t('expertise.map.hint'),
  },
  depth: {
    headingId: 'expertise-depth-title',
    title: t('expertise.depth.title'),
  },
  index: {
    headingId: 'expertise-index-title',
    eyebrow: t('expertise.index.eyebrow'),
    title: t('expertise.index.title'),
    lead: t('expertise.index.lead'),
  },
}));

usePageSeo(
  () => t('nav.expertise'),
  () => t('expertise.lead'),
);
</script>

<style scoped src="./index.css" />
