<template>
  <div class="station-bay">
    <screen-header v-bind="header" />
    <p class="station-bay__note dq-body-sm">{{ labels.sandboxNote }}</p>
    <section class="station-bay__experiments" aria-labelledby="station-bay-title">
      <h2 id="station-bay-title" class="dq-heading-md">{{ labels.experimentsTitle }}</h2>
      <p v-if="isEmpty" class="station-bay__empty dq-body">{{ labels.empty }}</p>
      <ul v-else class="station-bay__grid">
        <app-card v-for="item in experiments" :key="item.id" tag="li">
          <p class="dq-eyebrow">{{ item.id }}</p>
          <h3 class="dq-heading-sm">{{ item.title }}</h3>
          <p class="station-bay__summary dq-body-sm">{{ item.summary }}</p>
          <router-link v-if="item.hasDemo" :to="item.path">{{ labels.openExperiment }}</router-link>
          <p v-else class="station-bay__summary dq-body-sm">{{ labels.plannedExperiment }}</p>
        </app-card>
      </ul>
    </section>
    <nav class="station-bay__nav">
      <router-link to="/station">{{ labels.toStation }}</router-link>
    </nav>
    <screen-actions :professional-label="labels.toProfessional" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppCard } from '@shared/ui';
import { LabTrack } from '@modules/content';

import { ScreenActions, ScreenHeader } from '../components';
import { useSpaceContext } from '../composables';
import { findLabDemo, getLabPath } from '../model';
import type { StationBayScreenProps } from './StationBayScreen.types.ts';

/**
 * Отсек станции: эксперименты своего трека из контента; карточки с песочницей ведут на экран
 * эксперимента, остальные помечены как запланированные.
 */
const { track } = defineProps<StationBayScreenProps>();

const { content, texts } = useSpaceContext();

const header = computed(() =>
  track === LabTrack.CREATIVE
    ? texts.planned['station-creative']
    : texts.planned['station-engineering'],
);

const experiments = computed(() =>
  content.labs
    .filter((lab) => lab.track === track)
    .map(({ id, title, summary }) => ({
      id,
      title,
      summary,
      path: getLabPath(id),
      hasDemo: findLabDemo(id) !== undefined,
    })),
);

const isEmpty = computed(() => experiments.value.length === 0);

const labels = computed(() => texts.station);
</script>

<style scoped src="./StationBayScreen.css" />
