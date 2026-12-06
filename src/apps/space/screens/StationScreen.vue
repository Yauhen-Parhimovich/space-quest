<template>
  <div class="station-screen">
    <screen-header v-bind="header" />
    <section class="station-screen__bays" aria-labelledby="station-bays-title">
      <h2 id="station-bays-title" class="dq-heading-md">{{ labels.baysTitle }}</h2>
      <ul class="station-screen__grid">
        <app-card v-for="bay in bays" :key="bay.id" tag="li" interactive>
          <p class="dq-eyebrow">{{ bay.eyebrow }}</p>
          <h3 class="dq-heading-sm">
            <router-link class="station-screen__link" :to="bay.path">{{ bay.title }}</router-link>
          </h3>
          <p class="station-screen__summary dq-body-sm">{{ bay.lead }}</p>
          <p class="station-screen__count dq-body-sm">{{ bay.count }}</p>
        </app-card>
      </ul>
    </section>
    <screen-actions :professional-label="labels.toProfessional" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppCard } from '@shared/ui';
import { LabTrack } from '@modules/content';

import { ScreenActions, ScreenHeader } from '../components';
import { useSpaceContext } from '../composables';
import { RouteName } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import { STATION_SECTOR_ID } from '../scene';

type BayRouteName = typeof RouteName.STATION_ENGINEERING | typeof RouteName.STATION_CREATIVE;

/** Исследовательская станция ASTERION: два отсека лаборатории с числом экспериментов. */
const { content, texts } = useSpaceContext();

// Сектор ASTERION открывается этим экраном: визит станции засчитывается как визит сектора.
useProgressStore().recordEvent(ProgressEventType.SECTOR_VISIT, STATION_SECTOR_ID);

const header = computed(() => texts.planned.station);

const labels = computed(() => ({
  baysTitle: texts.station.baysTitle,
  toProfessional: texts.station.toProfessional,
}));

const bays = computed(() => [
  buildBay(LabTrack.ENGINEERING, RouteName.STATION_ENGINEERING, '/station/engineering'),
  buildBay(LabTrack.CREATIVE, RouteName.STATION_CREATIVE, '/station/creative'),
]);

function buildBay(track: LabTrack, name: BayRouteName, path: string) {
  const count = content.labs.filter((lab) => lab.track === track).length;
  const { eyebrow, title, lead } = texts.planned[name];
  return { id: track, path, eyebrow, title, lead, count: `${texts.station.experiments}: ${count}` };
}
</script>

<style scoped src="./StationScreen.css" />
