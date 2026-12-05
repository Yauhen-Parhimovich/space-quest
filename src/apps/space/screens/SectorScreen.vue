<template>
  <div v-if="view" class="sector-screen">
    <screen-header v-bind="view.header" />
    <scene-backdrop>
      <adaptive-render-host
        v-bind="view.host"
        @select="handleSelect"
        @flight-done="handleFlightDone"
        @error="handleRenderError"
      />
    </scene-backdrop>
    <p v-if="gameOnly" class="sector-screen__note dq-body-sm">{{ labels.gameOnly }}</p>
    <echo-signal v-if="isEcho" />
    <section
      v-if="hasObjects"
      class="sector-screen__objects"
      aria-labelledby="sector-objects-title"
    >
      <h2 id="sector-objects-title" class="dq-heading-md">{{ labels.objectsTitle }}</h2>
      <ul class="sector-screen__grid">
        <app-card v-for="item in view.objects" :key="item.id" tag="li" interactive>
          <p class="dq-eyebrow">{{ item.eyebrow }}</p>
          <h3 class="dq-heading-sm">
            <router-link class="sector-screen__link" :to="item.path">{{ item.title }}</router-link>
          </h3>
          <p class="sector-screen__summary dq-body-sm">{{ item.summary }}</p>
        </app-card>
      </ul>
    </section>
    <screen-actions :professional-label="labels.toProfessional" />
  </div>
  <not-found-screen v-else />
</template>

<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';
import { useRouter } from 'vue-router';

import { AppCard } from '@shared/ui';
import { SectorId } from '@modules/content';
import { AdaptiveRenderHost } from '@modules/renderer-three';
import type { Sector } from '@modules/content';
import type { CameraRequest } from '@modules/renderer';

import { EchoSignal, SceneBackdrop, ScreenActions, ScreenHeader } from '../components';
import { useSpaceContext } from '../composables';
import { useShipCosmetics } from '../cosmetics';
import { findSector } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import {
  buildCameraRequest,
  buildSectorScene,
  getRenderSettings,
  getSectorObjects,
  recordRenderFailure,
  useRenderPreferenceStore,
} from '../scene';
import NotFoundScreen from './NotFoundScreen.vue';
import type { SectorScreenProps } from './SectorScreen.types.ts';

/**
 * Обзор планеты или станции по общему шаблону (эталон — FORGE): сцена с объектами на орбите и
 * те же объекты карточками — миссии кейсов сектора, у ASTERION ещё и станция. Неизвестный
 * сектор — экран «сигнал потерян».
 */
const { id } = defineProps<SectorScreenProps>();

const { content, texts } = useSpaceContext();
const router = useRouter();
const progress = useProgressStore();
const { stationLights } = useShipCosmetics();

const settings = getRenderSettings(useRenderPreferenceStore().preference);
const targetId = shallowRef<string | undefined>();

const sector = computed(() => findSector(content, id));

const view = computed(() => sector.value && buildView(sector.value));

const hasObjects = computed(() => (view.value?.objects.length ?? 0) > 0);

const isEcho = computed(() => sector.value?.id === SectorId.ECHO);

const gameOnly = computed(() => sector.value?.professionalSection === undefined);

const labels = computed(() => ({
  gameOnly: texts.sector.gameOnly,
  objectsTitle: texts.sector.objectsTitle,
  toProfessional: gameOnly.value ? texts.professional : texts.sector.toProfessional,
}));

function buildView({ id: sectorId, name, topic, summary }: Sector) {
  const objects = getSectorObjects(content, sectorId, texts.planned.station);
  return {
    header: { eyebrow: `${texts.sector.eyebrow} / ${topic}`, title: name, lead: summary },
    host: {
      scene: buildSectorScene(sectorId, objects, stationLights.value),
      label: `${texts.sector.sceneLabel} ${name}`,
      camera: buildCameraRequest(targetId.value),
      ...settings,
    },
    objects: objects.map((item) => ({
      id: item.id,
      title: item.title,
      summary: item.summary,
      path: item.path,
      eyebrow: `${texts.sector.objectEyebrow[item.kind]} / ${item.label}`,
    })),
  };
}

/** 3D упал: эта сцена уже ушла на 2D, следующие экраны не будут пробовать упавший режим. */
function handleRenderError(): void {
  recordRenderFailure(settings.mode);
}

function handleSelect(objectId: string): void {
  targetId.value = objectId;
}

/** Камера у выбранного объекта — открываем миссию или станцию. */
function handleFlightDone(request: CameraRequest): void {
  const path = view.value?.objects.find((item) => item.id === request.targetId)?.path;
  if (path !== undefined) {
    void router.push(path);
  }
}

/** Визит засчитывается один раз на сектор; неизвестный ID не считается. */
function handleSectorOpen(sectorId: string | undefined): void {
  targetId.value = undefined;
  if (sectorId !== undefined) {
    progress.recordEvent(ProgressEventType.SECTOR_VISIT, sectorId);
  }
}

watch(() => sector.value?.id, handleSectorOpen, { immediate: true });
</script>

<style scoped src="./SectorScreen.css" />
