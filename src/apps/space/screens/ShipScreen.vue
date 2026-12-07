<template>
  <div class="ship-screen">
    <screen-header v-bind="header" />
    <scene-backdrop>
      <adaptive-render-host v-bind="host" @select="handleCourse" @error="handleRenderError">
        <div class="ship-screen__hud">
          <div class="ship-screen__pad" role="group" :aria-label="labels.padLabel">
            <app-button
              v-for="button in padButtons"
              :key="button.direction"
              :class="button.classes"
              :aria-label="button.label"
              :size="ButtonSize.SM"
              :variant="ButtonVariant.SECONDARY"
              icon-only
              @pointerdown="handlePadPress(button.direction)"
              @pointerup="handlePadRelease(button.direction)"
              @pointerleave="handlePadRelease(button.direction)"
              @pointercancel="handlePadRelease(button.direction)"
              @keydown.enter.prevent="handlePadNudge(button.direction)"
              @keydown.space.prevent="handlePadNudge(button.direction)"
            >
              <span aria-hidden="true">{{ button.glyph }}</span>
            </app-button>
          </div>
          <app-button
            class="ship-screen__scan-button"
            :size="ButtonSize.SM"
            :variant="ButtonVariant.SECONDARY"
            @click="handleScan"
          >
            {{ scanButton }}
          </app-button>
          <app-button class="ship-screen__exit" :size="ButtonSize.SM" @click="handleExit">
            <span aria-hidden="true">←</span> {{ labels.toMap }}
          </app-button>
          <p class="ship-screen__status dq-mono" aria-live="polite">{{ status }}</p>
        </div>
      </adaptive-render-host>
    </scene-backdrop>
    <p class="ship-screen__hint dq-body-sm">{{ labels.hint }}</p>
    <section class="ship-screen__readout" aria-labelledby="ship-scan-title" aria-live="polite">
      <h2 id="ship-scan-title" class="dq-heading-md">{{ labels.scanTitle }}</h2>
      <template v-if="readout">
        <p class="ship-screen__readout-title dq-mono">{{ readout.title }}</p>
        <p class="dq-body-sm">{{ readout.text }}</p>
      </template>
    </section>
    <section class="ship-screen__course" aria-labelledby="ship-course-title">
      <h2 id="ship-course-title" class="dq-heading-md">{{ labels.courseTitle }}</h2>
      <p class="dq-body-sm">{{ labels.courseLead }}</p>
      <ul class="ship-screen__systems">
        <li v-for="system in systems" :key="system.id">
          <app-button
            :variant="ButtonVariant.QUIET"
            :aria-pressed="system.pressed"
            @click="handleCourse(system.id)"
          >
            {{ system.name }}
          </app-button>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRouter } from 'vue-router';

import { AppButton, ButtonSize, ButtonVariant } from '@shared/ui';
import { AdaptiveRenderHost } from '@modules/renderer-three';

import { SoundCue, useSoundStore } from '../audio';
import { SceneBackdrop, ScreenHeader } from '../components';
import { useSpaceContext } from '../composables';
import { useShipCosmetics } from '../cosmetics';
import {
  FLIGHT_EVENT_ID,
  FlightDirection,
  ScanTargetKind,
  useShipFlight,
  useShipScan,
} from '../flight';
import { RouteName } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import {
  buildCameraRequest,
  buildFlightScene,
  GALAXY_SYSTEM_QUERY,
  getRenderSettings,
  recordRenderFailure,
  SceneNotice,
  useRenderPreferenceStore,
  useSceneNoticeStore,
} from '../scene';
import type { FlightSystem, ScanTarget } from '../flight';

/**
 * Свободный полёт (GDD §7): корабль над картой галактики, вид сверху. Управление — стрелки/WASD,
 * экранный крестик и список «Проложить курс» (выбор системы на сцене делает то же). Пробел или
 * «Скан» сканируют окрестность и пишут событие `scan` со сводкой системы. Escape или
 * «На карту» засчитывают вылет и возвращают на карту к ближайшей системе. Ничего
 * профессионального здесь нет — режим необязательный.
 */
const { content, texts } = useSpaceContext();
const router = useRouter();
const progress = useProgressStore();
const notices = useSceneNoticeStore();
const sound = useSoundStore();
const { shipLook } = useShipCosmetics();

const settings = getRenderSettings(useRenderPreferenceStore().preference);
const scene = buildFlightScene(content.sectors);
const flightSystems: FlightSystem[] = scene.nodes.map((node) => ({
  id: node.id,
  position: { x: node.position.x, y: node.position.y },
}));

const { ship, sceneShip, courseId, arrivedId, nearestId, press, release, nudge, setCourse } =
  useShipFlight({
    systems: getFlightSystems,
    reducedMotion: settings.reducedMotion,
    onExit: handleExit,
    onScan: handleScan,
  });

const { reading, charging, scan } = useShipScan({
  position: getShipPosition,
  systems: getFlightSystems,
  onFound: handleScanFound,
});

const padGlyphs: Record<FlightDirection, string> = {
  [FlightDirection.UP]: '▲',
  [FlightDirection.LEFT]: '◀',
  [FlightDirection.RIGHT]: '▶',
  [FlightDirection.DOWN]: '▼',
};

const header = computed(() => texts.planned.ship);

const labels = computed(() => ({
  padLabel: texts.ship.padLabel,
  toMap: texts.ship.toMap,
  hint: texts.ship.hint,
  courseTitle: texts.ship.courseTitle,
  courseLead: texts.ship.courseLead,
  scanTitle: texts.ship.scan.title,
}));

const scanButton = computed(() =>
  charging.value ? texts.ship.scan.charging : texts.ship.scan.button,
);

/** Сводка последнего скана: у системы — название, тема и описание сектора из контента. */
const readout = computed(() =>
  reading.value === undefined ? undefined : getReadout(reading.value),
);

const host = computed(() => ({
  scene,
  label: texts.ship.sceneLabel,
  camera: buildCameraRequest(),
  ship: { ...sceneShip.value, ...shipLook.value },
  ...settings,
}));

const padButtons = computed(() =>
  Object.values(FlightDirection).map((direction) => ({
    direction,
    glyph: padGlyphs[direction],
    label: texts.ship.pad[direction],
    classes: ['ship-screen__pad-button', `ship-screen__pad-button--${direction}`],
  })),
);

const systems = computed(() =>
  content.sectors.map((sector) => ({
    id: sector.id,
    name: sector.name,
    pressed: sector.id === courseId.value,
  })),
);

/** Строка для скринридера и HUD: куда летим или у какой системы стоим. */
const status = computed(() => {
  const course = getSectorName(courseId.value);
  if (course !== undefined) {
    return `${texts.ship.courseActive} ${course}`;
  }
  const arrived = getSectorName(arrivedId.value);
  return arrived === undefined ? '' : `${texts.ship.arrived} ${arrived}`;
});

function getFlightSystems(): readonly FlightSystem[] {
  return flightSystems;
}

function getShipPosition(): FlightSystem['position'] {
  return ship.value.position;
}

function getReadout(target: ScanTarget): { title: string; text: string } {
  const { scan: scanTexts } = texts.ship;
  if (target.kind === ScanTargetKind.DEEP_SPACE) {
    return { title: scanTexts.deepSpaceTitle, text: scanTexts.deepSpaceText };
  }
  const sector =
    target.kind === ScanTargetKind.SYSTEM
      ? content.sectors.find((item) => item.id === target.id)
      : undefined;
  if (sector === undefined) {
    return { title: scanTexts.emptyTitle, text: scanTexts.emptyText };
  }
  return {
    title: `${scanTexts.system} ${sector.name} · ${sector.topic}`,
    text: sector.summary,
  };
}

function getSectorName(id: string | undefined): string | undefined {
  return content.sectors.find((sector) => sector.id === id)?.name;
}

function handleCourse(id: string): void {
  setCourse(id);
  sound.play(SoundCue.FLIGHT_START);
}

/** Прибытие к системе по курсу. */
function handleArrived(id: string | undefined): void {
  if (id !== undefined) {
    sound.play(SoundCue.FLIGHT_END);
  }
}

function handleScan(): void {
  if (!charging.value) {
    sound.play(SoundCue.SCAN);
  }
  scan();
}

function handleScanFound(eventId: string): void {
  progress.recordEvent(ProgressEventType.SCAN, eventId);
}

function handlePadPress(direction: FlightDirection): void {
  press(direction);
}

function handlePadRelease(direction: FlightDirection): void {
  release(direction);
}

function handlePadNudge(direction: FlightDirection): void {
  nudge(direction);
}

/** Вылет засчитывается при возврате; карта открывается с ближайшей к кораблю системой. */
function handleExit(): void {
  progress.recordEvent(ProgressEventType.FLIGHT_COMPLETED, FLIGHT_EVENT_ID);
  const query = nearestId.value === undefined ? {} : { [GALAXY_SYSTEM_QUERY]: nearestId.value };
  void router.push({ name: RouteName.GALAXY, query });
}

/** WebGL упал на ходу: хост сам ушёл в 2D, сообщаем об этом уведомлением HUD (9.D3). */
function handleRenderError(): void {
  recordRenderFailure(settings.mode);
  notices.show(SceneNotice.WEBGL_UNAVAILABLE);
}

watch(arrivedId, handleArrived);
</script>

<style scoped src="./ShipScreen.css" />
