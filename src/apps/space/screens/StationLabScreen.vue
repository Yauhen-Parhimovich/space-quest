<template>
  <div v-if="view" :class="rootClass">
    <screen-header class="station-lab__heading" v-bind="view.header" />
    <router-link class="station-lab__back" :to="view.bayPath">
      <span aria-hidden="true">←</span> {{ labels.toBay }}
    </router-link>
    <section class="station-lab__sandbox" aria-labelledby="station-lab-title">
      <h2 id="station-lab-title" class="station-lab__sr">{{ labels.sandboxLabel }}</h2>
      <lab-demo-host
        v-if="demo"
        :key="locale"
        v-model:tab="tab"
        :demo="demo"
        :locale="locale"
        :labels="workspaceLabels"
      />
      <p v-else class="station-lab__planned">{{ labels.plannedLead }}</p>
    </section>
    <nav class="station-lab__nav" :aria-label="labels.navLabel">
      <p v-if="isFlat" class="station-lab__note">{{ labels.flatNote }}</p>
      <app-button :href="professionalHref" :variant="secondary">
        {{ labels.toProfessional }} <span aria-hidden="true">↗</span>
      </app-button>
      <router-link v-slot="{ href, navigate }" custom :to="stationPath">
        <app-button :href="href" :variant="secondary" @click="navigate">
          <span aria-hidden="true">←</span> {{ labels.toStation }}
        </app-button>
      </router-link>
    </nav>
    <scene-backdrop class="station-lab__scene" :painted="painted" />
  </div>
  <not-found-screen v-else />
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { AppButton, ButtonVariant } from '@shared/ui';
import { LabLayout, provideLabLayout, WorkspaceTab } from '@modules/lab';
import { LabDemoHost } from '@modules/lab-demos';
import { RenderMode } from '@modules/renderer';
import { RoomBackdrop } from '@modules/renderer-three';
import type { LabExperiment } from '@modules/content';

import { SceneBackdrop, ScreenHeader } from '../components';
import { useSpaceContext, useSpaceNav } from '../composables';
import { findLabDemo, findLabExperiment, getBayPath } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import { getRenderSettings, STATION_PATH, useRenderPreferenceStore } from '../scene';
import NotFoundScreen from './NotFoundScreen.vue';
import type { StationLabScreenProps } from './StationLabScreen.types.ts';

/**
 * Экран эксперимента лаборатории (макеты 1:61–1:63): лаборатория станции в расфокусе фоном,
 * шапка на стекле, «← К отсеку»; песочница — воркспейс в две стеклянные колонки (раскладка
 * `split`), внизу правой колонки — Professional и «← К станции». На узком экране — одна панель.
 * Запуск песочницы (открытие эксперимента с готовой демонстрацией) засчитывается один раз
 * событием `lab_experiment`.
 */
const { id } = defineProps<StationLabScreenProps>();

provideLabLayout(LabLayout.SPLIT);

const { content, locale, texts } = useSpaceContext();
const { professionalHref } = useSpaceNav();
const progress = useProgressStore();

const settings = getRenderSettings(useRenderPreferenceStore().preference);
const isFlat = settings.mode === RenderMode.FLAT;
const secondary = ButtonVariant.SECONDARY;
const stationPath = STATION_PATH;

const tab = ref<WorkspaceTab>(WorkspaceTab.DEMO);

const painted = computed(() => ({
  backdrop: RoomBackdrop.LAB,
  quality: settings.quality,
  blurred: true,
}));

const lab = computed(() => findLabExperiment(content, id));
const demo = computed(() => findLabDemo(id));

/** ID эксперимента с готовой песочницей; пустая строка — запускать нечего. */
const launchedId = computed(() => (demo.value && lab.value ? lab.value.id : ''));

const labels = computed(() => ({
  ...texts.station.lab,
  toBay: texts.station.toBay,
  toStation: texts.station.toStation,
  toProfessional: texts.station.toProfessional,
  flatNote: texts.station.flatNote,
}));

const workspaceLabels = computed(() => texts.station.workspace);

const rootClass = computed(() => ({
  'station-lab': true,
  'station-lab--sandbox': demo.value !== undefined,
}));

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
