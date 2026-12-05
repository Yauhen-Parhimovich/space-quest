<template>
  <div class="galaxy-screen">
    <screen-header v-bind="header" />
    <scene-backdrop>
      <adaptive-render-host
        v-bind="host"
        @select="handleSelect"
        @flight-done="handleFlightDone"
        @error="handleRenderError"
      >
        <p class="galaxy-screen__hud dq-mono">
          {{ labels.visited }} <strong>{{ visitedCount }}</strong>
        </p>
      </adaptive-render-host>
    </scene-backdrop>
    <section class="galaxy-screen__systems" aria-labelledby="galaxy-systems-title">
      <h2 id="galaxy-systems-title" class="dq-heading-md">{{ labels.sectorsTitle }}</h2>
      <ul ref="grid" class="galaxy-screen__grid">
        <app-card
          v-for="sector in sectors"
          :key="sector.id"
          tag="li"
          interactive
          :data-sector-id="sector.id"
        >
          <p class="dq-eyebrow">{{ sector.eyebrow }}</p>
          <h3 class="dq-heading-sm">
            <router-link class="galaxy-screen__link" :to="sector.path">{{
              sector.name
            }}</router-link>
          </h3>
          <p class="galaxy-screen__summary dq-body-sm">{{ sector.summary }}</p>
        </app-card>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, shallowRef, useTemplateRef } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { AppCard } from '@shared/ui';
import { AdaptiveRenderHost } from '@modules/renderer-three';
import type { CameraRequest } from '@modules/renderer';

import { SoundCue, useSoundStore } from '../audio';
import { SceneBackdrop, ScreenHeader } from '../components';
import { useSpaceContext } from '../composables';
import { ProgressEventType, useProgressStore } from '../progress';
import {
  buildCameraRequest,
  buildGalaxyScene,
  GALAXY_SYSTEM_QUERY,
  getRenderSettings,
  getSectorPath,
  recordRenderFailure,
  useRenderPreferenceStore,
} from '../scene';

/**
 * Карта галактики: сцена систем (3D или 2D по устройству) и тот же список карточками ниже. Выбор системы на сцене
 * наводит камеру, по прибытии открывается обзор сектора. После свободного полёта в адресе приходит
 * ближайшая к кораблю система — фокус встаёт на её карточку.
 */
const { content, texts } = useSpaceContext();
const route = useRoute();
const router = useRouter();
const progress = useProgressStore();
const sound = useSoundStore();

const grid = useTemplateRef<HTMLElement>('grid');

const settings = getRenderSettings(useRenderPreferenceStore().preference);
const targetId = shallowRef<string | undefined>();

const header = computed(() => ({
  eyebrow: texts.galaxy.eyebrow,
  title: texts.galaxy.title,
  lead: texts.galaxy.lead,
}));

const labels = computed(() => ({
  sectorsTitle: texts.galaxy.sectorsTitle,
  visited: texts.galaxy.visited,
}));

const host = computed(() => ({
  scene: buildGalaxyScene(content.sectors),
  label: texts.galaxy.sceneLabel,
  camera: buildCameraRequest(targetId.value),
  ...settings,
}));

const visitedCount = computed(() => {
  const visited = content.sectors.filter((sector) =>
    progress.checkRecorded(ProgressEventType.SECTOR_VISIT, sector.id),
  );
  return `${visited.length}/${content.sectors.length}`;
});

const sectors = computed(() =>
  content.sectors.map((sector) => ({
    id: sector.id,
    name: sector.name,
    summary: sector.summary,
    eyebrow: `${texts.galaxy.sectorEyebrow} / ${sector.topic}`,
    path: getSectorPath(sector.id),
  })),
);

/** 3D упал: эта сцена уже ушла на 2D, следующие экраны не будут пробовать упавший режим. */
function handleRenderError(): void {
  recordRenderFailure(settings.mode);
}

function handleSelect(id: string): void {
  targetId.value = id;
  sound.play(SoundCue.SELECT);
}

/** Возврат из свободного полёта: ссылка ближайшей системы получает фокус. */
function focusReturnedSystem(): void {
  const id = route.query[GALAXY_SYSTEM_QUERY];
  if (typeof id !== 'string') {
    return;
  }
  const card = [...(grid.value?.querySelectorAll<HTMLElement>('[data-sector-id]') ?? [])].find(
    (item) => item.dataset['sectorId'] === id,
  );
  card?.querySelector('a')?.focus();
}

/** Камера долетела до выбранной системы — открываем её обзор. */
function handleFlightDone(request: CameraRequest): void {
  if (request.targetId !== undefined) {
    void router.push(getSectorPath(request.targetId));
  }
}

onMounted(focusReturnedSystem);
</script>

<style scoped src="./GalaxyScreen.css" />
