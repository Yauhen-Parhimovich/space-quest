<template>
  <div class="galaxy-screen">
    <screen-header v-bind="header" />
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
    <section class="galaxy-screen__systems" aria-labelledby="galaxy-systems-title">
      <h2 id="galaxy-systems-title" class="dq-heading-md">{{ labels.sectorsTitle }}</h2>
      <ul class="galaxy-screen__grid">
        <app-card v-for="sector in sectors" :key="sector.id" tag="li" interactive>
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
import { computed, shallowRef } from 'vue';
import { useRouter } from 'vue-router';

import { AppCard } from '@shared/ui';
import { AdaptiveRenderHost } from '@modules/renderer-three';
import type { CameraRequest } from '@modules/renderer';

import { ScreenHeader } from '../components';
import { useSpaceContext } from '../composables';
import { ProgressEventType, useProgressStore } from '../progress';
import {
  buildCameraRequest,
  buildGalaxyScene,
  getRenderSettings,
  getSectorPath,
  recordRenderFailure,
} from '../scene';

/**
 * Карта галактики: сцена систем (3D или 2D по устройству) и тот же список карточками ниже. Выбор системы на сцене
 * наводит камеру, по прибытии открывается обзор сектора.
 */
const { content, texts } = useSpaceContext();
const router = useRouter();
const progress = useProgressStore();

const settings = getRenderSettings();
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
}

/** Камера долетела до выбранной системы — открываем её обзор. */
function handleFlightDone(request: CameraRequest): void {
  if (request.targetId !== undefined) {
    void router.push(getSectorPath(request.targetId));
  }
}
</script>

<style scoped src="./GalaxyScreen.css" />
