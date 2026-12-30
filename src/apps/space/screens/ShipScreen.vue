<template>
  <div :class="classes" :data-flight="flightState">
    <screen-header class="ship-screen__heading" v-bind="header" />
    <hud-flight-radar class="ship-screen__radar" v-bind="radar" />
    <scene-backdrop class="ship-screen__scene">
      <ship-chase-view v-bind="chase" />
    </scene-backdrop>
    <section class="ship-screen__pilot" :aria-label="labels.pilot">
      <div class="ship-screen__pad" role="group" :aria-label="labels.padLabel">
        <app-button
          v-for="button in padButtons"
          :key="button.control"
          :class="button.classes"
          :aria-label="button.label"
          :size="ButtonSize.SM"
          :variant="ButtonVariant.SECONDARY"
          icon-only
          @pointerdown="handlePadPress(button.control)"
          @pointerup="handlePadRelease(button.control)"
          @pointerleave="handlePadRelease(button.control)"
          @pointercancel="handlePadRelease(button.control)"
          @keydown.enter.prevent="handlePadNudge(button.control)"
          @keydown.space.prevent="handlePadNudge(button.control)"
        >
          <span aria-hidden="true">{{ button.glyph }}</span>
        </app-button>
        <app-button
          class="ship-screen__dock"
          :aria-label="labels.dock"
          :title="labels.dock"
          :disabled="dockDisabled"
          :size="ButtonSize.SM"
          icon-only
          @click="handleDockClick"
        >
          <span aria-hidden="true">{{ dockGlyph }}</span>
        </app-button>
      </div>
      <div class="ship-screen__console">
        <app-button class="ship-screen__scan-button" :size="ButtonSize.SM" @click="handleScan">
          {{ scanButton.label }} <kbd class="ship-screen__key" aria-hidden="true">Space</kbd>
        </app-button>
        <span :class="scanButton.chargeClasses" aria-hidden="true" />
        <p class="ship-screen__status" aria-live="polite">{{ status }}</p>
        <app-button
          class="ship-screen__exit"
          :size="ButtonSize.SM"
          :variant="ButtonVariant.SECONDARY"
          @click="handleExit"
        >
          <span aria-hidden="true">←</span> {{ labels.toMap }}
          <kbd class="ship-screen__key" aria-hidden="true">Esc</kbd>
        </app-button>
      </div>
    </section>
    <hud-selected-panel class="ship-screen__scanner" v-bind="readout.info" aria-live="polite">
      <router-link v-if="readout.path" v-slot="{ href, navigate }" custom :to="readout.path">
        <app-button :href="href" @click="navigate">
          {{ labels.open }} <span aria-hidden="true">→</span>
        </app-button>
      </router-link>
      <app-button v-if="readout.professionalHref" :href="readout.professionalHref" :variant="quiet">
        {{ labels.toProfessional }} <span aria-hidden="true">↗</span>
      </app-button>
    </hud-selected-panel>
    <section class="ship-screen__course" aria-labelledby="ship-course-title">
      <h2 id="ship-course-title" class="ship-screen__course-title">{{ labels.courseTitle }}</h2>
      <ul class="ship-screen__systems">
        <li v-for="chip in chips" :key="chip.id">
          <hud-row-chip v-bind="chip.props" @select="handleCourse(chip.id)" />
        </li>
      </ul>
      <p class="ship-screen__hint">{{ labels.hint }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';
import { useRouter } from 'vue-router';

import { AppButton, ButtonSize, ButtonVariant } from '@shared/ui';
import { RenderMode } from '@modules/renderer';

import { SoundCue, useSoundStore } from '../audio';
import { ShipChaseView } from '../chase';
import {
  HudFlightRadar,
  HudRowChip,
  HudSelectedPanel,
  SceneBackdrop,
  ScreenHeader,
} from '../components';
import { useSpaceContext } from '../composables';
import { ShipPaint, useShipCosmetics } from '../cosmetics';
import { FLIGHT_EVENT_ID, FlightControl, SCAN_RADIUS, useShipFlight, useShipScan } from '../flight';
import { RouteName } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import { GALAXY_SYSTEM_QUERY, getSectorPath, useRenderSettings } from '../scene';
import {
  buildShipReadout,
  buildShipSystems,
  DOCK_GLYPH,
  getRadarSummary,
  getShipStatus,
  getShipTag,
  PAD_GLYPHS,
} from '../ship';
import type { FlightSystem } from '../flight';

/**
 * Свободный полёт (GDD §7, макеты 1:53–1:55): камера за кораблём DQ-01, полёт слоями — небо,
 * станции, астероиды (9.R10). Механика — над картой галактики: управление от корабля (10.D10) —
 * стрелками/WASD и «Пультом пилота», автопилот — чипами полосы «Курс»; где корабль, видно на
 * «Радаре». Enter или «Стыковка» у системы открывают её экран и засчитывают вылет. Пробел или
 * «Скан» сканируют окрестность: «Данные сканера» показывают систему и ведут в неё, событие `scan`
 * пишется в прогресс. Escape или «На карту» засчитывают вылет и возвращают на карту к ближайшей
 * системе. В 2D и при reduced motion кадр статичный, управление то же. Режим необязательный.
 */
const context = useSpaceContext();
const { content, texts } = context;
const router = useRouter();
const progress = useProgressStore();
const sound = useSoundStore();
const { paints, shipLook } = useShipCosmetics();

const settings = useRenderSettings();
const isFlat = computed(() => settings.value.mode === RenderMode.FLAT);
const isAnimated = computed(() => !isFlat.value && !settings.value.reducedMotion);
const quiet = ButtonVariant.QUIET;
const dockGlyph = DOCK_GLYPH;
const systems = buildShipSystems(context);

const {
  ship,
  courseId,
  arrivedId,
  nearestId,
  dockId,
  state: flightState,
  press,
  release,
  nudge,
  setCourse,
  dock,
} = useShipFlight({
  systems: getFlightSystems,
  reducedMotion: settings.value.reducedMotion,
  onExit: handleExit,
  onScan: handleScan,
  onDock: handleDock,
});

const { reading, charging, scan } = useShipScan({
  position: getShipPosition,
  systems: getFlightSystems,
  onFound: handleScanFound,
});

const scanAt = shallowRef<number | undefined>();

const header = computed(() => texts.planned.ship);

const labels = computed(() => ({
  pilot: texts.ship.pilotLabel,
  padLabel: texts.ship.padLabel,
  dock: texts.ship.dock,
  toMap: texts.ship.toMap,
  hint: texts.ship.hint,
  courseTitle: texts.ship.courseTitle,
  open: texts.ship.scan.open,
  toProfessional: texts.ship.scan.toProfessional,
}));

const classes = computed(() => ({
  'ship-screen': true,
  'ship-screen--flat': isFlat.value,
}));

const scanButton = computed(() => ({
  label: charging.value ? texts.ship.scan.charging : texts.ship.scan.button,
  chargeClasses: {
    'ship-screen__charge': true,
    'ship-screen__charge--charging': charging.value,
  },
}));

/** Окраска корпуса — тоном поверх картинки; заводская «Сталь» картинку не трогает. */
const hull = computed(() =>
  paints.value.some((paint) => paint.selected && paint.paint !== ShipPaint.BASE)
    ? shipLook.value.hull
    : undefined,
);

const chase = computed(() => ({
  ship: ship.value,
  systems: systems.chase,
  courseId: courseId.value,
  quality: settings.value.quality,
  animated: isAnimated.value,
  hull: hull.value,
  trail: shipLook.value.trail,
  scanAt: scanAt.value,
  ...(isFlat.value ? {} : { tag: { title: texts.ship.tagTitle, subtitle: tagSubtitle.value } }),
}));

const tagSubtitle = computed(() => {
  const target = systems.flight.find((system) => system.id === courseId.value);
  return getShipTag(context, ship.value.position, target, status.value);
});

const radar = computed(() => ({
  title: texts.ship.radarTitle,
  summary: radarSummary.value,
  systems: systems.chase,
  ship: { position: ship.value.position, heading: ship.value.heading },
  scanRadius: SCAN_RADIUS,
  ...(courseId.value === undefined ? {} : { courseId: courseId.value }),
}));

const radarSummary = computed(() => getRadarSummary(context, status.value, nearestId.value));

const padButtons = computed(() =>
  Object.values(FlightControl).map((control) => ({
    control,
    glyph: PAD_GLYPHS[control],
    label: texts.ship.pad[control],
    classes: ['ship-screen__pad-button', `ship-screen__pad-button--${control}`],
  })),
);

const dockDisabled = computed(() => dockId.value === undefined);

const chips = computed(() =>
  content.sectors.map((sector) => ({
    id: sector.id,
    props: {
      label: sector.name,
      selected: sector.id === courseId.value,
      visited: progress.checkRecorded(ProgressEventType.SECTOR_VISIT, sector.id),
    },
  })),
);

const status = computed(() =>
  getShipStatus(context, courseId.value, arrivedId.value, dockId.value),
);

const readout = computed(() => buildShipReadout(context, reading.value));

function getFlightSystems(): readonly FlightSystem[] {
  return systems.flight;
}

function getShipPosition(): FlightSystem['position'] {
  return ship.value.position;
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
    scanAt.value = performance.now();
  }
  scan();
}

function handleScanFound(eventId: string): void {
  progress.recordEvent(ProgressEventType.SCAN, eventId);
}

function handlePadPress(control: FlightControl): void {
  press(control);
}

function handlePadRelease(control: FlightControl): void {
  release(control);
}

function handlePadNudge(control: FlightControl): void {
  nudge(control);
}

function handleDockClick(): void {
  dock();
}

/**
 * Стыковка засчитывает вылет и открывает экран системы. Раскрытие станции в кадр — часть слоя
 * перелёта 10.S9b; до него экран открывается обычным переходом.
 */
function handleDock(id: string): void {
  progress.recordEvent(ProgressEventType.FLIGHT_COMPLETED, FLIGHT_EVENT_ID);
  sound.play(SoundCue.FLIGHT_END);
  void router.push(getSectorPath(id));
}

/** Вылет засчитывается при возврате; карта открывается с ближайшей к кораблю системой. */
function handleExit(): void {
  progress.recordEvent(ProgressEventType.FLIGHT_COMPLETED, FLIGHT_EVENT_ID);
  const query = nearestId.value === undefined ? {} : { [GALAXY_SYSTEM_QUERY]: nearestId.value };
  void router.push({ name: RouteName.GALAXY, query });
}

watch(arrivedId, handleArrived);
</script>

<style scoped src="./ShipScreen.css" />
