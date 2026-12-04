<template>
  <div class="ship-screen">
    <screen-header v-bind="header" />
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
        <app-button class="ship-screen__exit" :size="ButtonSize.SM" @click="handleExit">
          <span aria-hidden="true">←</span> {{ labels.toMap }}
        </app-button>
        <p class="ship-screen__status dq-mono" aria-live="polite">{{ status }}</p>
      </div>
    </adaptive-render-host>
    <p class="ship-screen__hint dq-body-sm">{{ labels.hint }}</p>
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
import { computed } from 'vue';
import { useRouter } from 'vue-router';

import { AppButton, ButtonSize, ButtonVariant } from '@shared/ui';
import { AdaptiveRenderHost } from '@modules/renderer-three';

import { ScreenHeader } from '../components';
import { useSpaceContext } from '../composables';
import { FLIGHT_EVENT_ID, FlightDirection, useShipFlight } from '../flight';
import { RouteName } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import {
  buildCameraRequest,
  buildFlightScene,
  GALAXY_SYSTEM_QUERY,
  getRenderSettings,
  recordRenderFailure,
} from '../scene';
import type { FlightSystem } from '../flight';

/**
 * Свободный полёт (GDD §7): корабль над картой галактики, вид сверху. Управление — стрелки/WASD,
 * экранный крестик и список «Проложить курс» (выбор системы на сцене делает то же). Escape или
 * «На карту» засчитывают вылет и возвращают на карту к ближайшей системе. Ничего
 * профессионального здесь нет — режим необязательный.
 */
const { content, texts } = useSpaceContext();
const router = useRouter();
const progress = useProgressStore();

const settings = getRenderSettings();
const scene = buildFlightScene(content.sectors);
const flightSystems: FlightSystem[] = scene.nodes.map((node) => ({
  id: node.id,
  position: { x: node.position.x, y: node.position.y },
}));

const { sceneShip, courseId, arrivedId, nearestId, press, release, nudge, setCourse } =
  useShipFlight({
    systems: getFlightSystems,
    reducedMotion: settings.reducedMotion,
    onExit: handleExit,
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
}));

const host = computed(() => ({
  scene,
  label: texts.ship.sceneLabel,
  camera: buildCameraRequest(),
  ship: sceneShip.value,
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

function getSectorName(id: string | undefined): string | undefined {
  return content.sectors.find((sector) => sector.id === id)?.name;
}

function handleCourse(id: string): void {
  setCourse(id);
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

function handleRenderError(): void {
  recordRenderFailure(settings.mode);
}
</script>

<style scoped src="./ShipScreen.css" />
