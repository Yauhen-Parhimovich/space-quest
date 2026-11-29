<template>
  <div v-if="view" class="station-lab">
    <screen-header v-bind="view.header" />
    <section class="station-lab__sandbox" aria-labelledby="station-lab-title">
      <h2 id="station-lab-title" class="dq-heading-md">{{ labels.sandboxLabel }}</h2>
      <lab-demo-host
        v-if="demo"
        :key="locale"
        v-model:tab="tab"
        :demo="demo"
        :locale="locale"
        :labels="workspaceLabels"
      />
      <p v-else class="station-lab__planned dq-body">{{ labels.plannedLead }}</p>
    </section>
    <nav class="station-lab__nav">
      <router-link :to="view.bayPath">{{ stationTexts.toBay }}</router-link>
      <router-link to="/station">{{ stationTexts.toStation }}</router-link>
    </nav>
    <screen-actions :professional-label="stationTexts.toProfessional" />
  </div>
  <not-found-screen v-else />
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { WorkspaceTab } from '@modules/lab';
import { LabDemoHost } from '@modules/lab-demos';
import type { LabExperiment } from '@modules/content';

import { ScreenActions, ScreenHeader } from '../components';
import { useSpaceContext } from '../composables';
import { findLabDemo, findLabExperiment, getBayPath } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import NotFoundScreen from './NotFoundScreen.vue';
import type { StationLabScreenProps } from './StationLabScreen.types.ts';

/**
 * Экран эксперимента лаборатории: песочница на месте. Запуск песочницы (открытие эксперимента
 * с готовой демонстрацией) засчитывается один раз событием `lab_experiment`.
 */
const { id } = defineProps<StationLabScreenProps>();

const { content, locale, texts } = useSpaceContext();
const progress = useProgressStore();

const tab = ref<WorkspaceTab>(WorkspaceTab.DEMO);

const lab = computed(() => findLabExperiment(content, id));
const demo = computed(() => findLabDemo(id));

/** ID эксперимента с готовой песочницей; пустая строка — запускать нечего. */
const launchedId = computed(() => (demo.value && lab.value ? lab.value.id : ''));

const stationTexts = computed(() => texts.station);
const labels = computed(() => texts.station.lab);
const workspaceLabels = computed(() => texts.station.workspace);

const view = computed(() => lab.value && buildView(lab.value));

function buildView(source: LabExperiment) {
  return {
    header: {
      eyebrow: `${labels.value.eyebrow} / ${source.id}`,
      title: source.title,
      lead: source.summary,
    },
    bayPath: getBayPath(source.track),
  };
}

function handleLabOpen(labId: string): void {
  if (labId !== '') {
    progress.recordEvent(ProgressEventType.LAB_EXPERIMENT, labId);
  }
}

watch(launchedId, handleLabOpen, { immediate: true });
// Новый эксперимент открывается на вкладке песочницы.
watch(
  () => id,
  () => {
    tab.value = WorkspaceTab.DEMO;
  },
);
</script>

<style scoped src="./StationLabScreen.css" />
