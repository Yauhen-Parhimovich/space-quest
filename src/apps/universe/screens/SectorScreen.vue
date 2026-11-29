<template>
  <div v-if="header" class="sector-screen">
    <screen-header v-bind="header" />
    <p v-if="gameOnly" class="sector-screen__note dq-body-sm">{{ labels.gameOnly }}</p>
    <screen-actions :professional-label="labels.toProfessional" />
  </div>
  <not-found-screen v-else />
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';

import { ScreenActions, ScreenHeader } from '../components';
import { useUniverseContext } from '../composables';
import { findSector } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import NotFoundScreen from './NotFoundScreen.vue';
import type { SectorScreenProps } from './SectorScreen.types.ts';

/** Обзор планеты или станции. Неизвестный сектор — экран «сигнал потерян». */
const { id } = defineProps<SectorScreenProps>();

const { content, texts } = useUniverseContext();
const progress = useProgressStore();

const sector = computed(() => findSector(content, id));

const header = computed(
  () =>
    sector.value && {
      eyebrow: `${texts.sector.eyebrow} / ${sector.value.topic}`,
      title: sector.value.name,
      lead: sector.value.summary,
    },
);

const gameOnly = computed(() => sector.value?.professionalSection === undefined);

const labels = computed(() => ({
  gameOnly: texts.sector.gameOnly,
  toProfessional: gameOnly.value ? texts.professional : texts.sector.toProfessional,
}));

/** Визит засчитывается один раз на сектор; неизвестный ID не считается. */
function handleSectorOpen(sectorId: string | undefined): void {
  if (sectorId !== undefined) {
    progress.recordEvent(ProgressEventType.SECTOR_VISIT, sectorId);
  }
}

watch(() => sector.value?.id, handleSectorOpen, { immediate: true });
</script>

<style scoped src="./SectorScreen.css" />
