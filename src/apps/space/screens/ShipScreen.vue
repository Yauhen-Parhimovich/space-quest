<template>
  <div :class="classes">
    <screen-header class="ship-screen__heading" v-bind="header" />
    <hud-flight-radar class="ship-screen__radar" v-bind="radar" />
    <scene-backdrop class="ship-screen__scene">
      <ship-chase-view v-bind="chase" />
    </scene-backdrop>
    <section class="ship-screen__pilot" :aria-label="labels.pilot">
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
import type { Sector } from '@modules/content';

import { SoundCue, useSoundStore } from '../audio';
import { buildChaseSystems, ShipChaseView } from '../chase';
import {
  HudFlightRadar,
  HudRowChip,
  HudSelectedPanel,
  SceneBackdrop,
  ScreenHeader,
} from '../components';
import { useSpaceContext } from '../composables';
import { ShipPaint, useShipCosmetics } from '../cosmetics';
import {
  FLIGHT_EVENT_ID,
  FlightDirection,
  SCAN_RADIUS,
  ScanTargetKind,
  useShipFlight,
  useShipScan,
} from '../flight';
import { buildProfessionalUrl, getProfessionalPath, RouteName } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import { buildFlightScene, GALAXY_SYSTEM_QUERY, getSectorPath, useRenderSettings } from '../scene';
import type { FlightSystem, ScanTarget } from '../flight';

/**
 * Свободный полёт (GDD §7, макеты 1:53–1:55): камера за кораблём DQ-01, полёт слоями — небо,
 * станции, астероиды (9.R10). Механика — над картой галактики: тяга стрелками/WASD и крестиком
 * «Пульта пилота», автопилот — чипами полосы «Курс»; где корабль, видно на «Радаре». Пробел или
 * «Скан» сканируют окрестность: «Данные сканера» показывают систему и ведут в неё, событие `scan`
 * пишется в прогресс. Escape или «На карту» засчитывают вылет и возвращают на карту к ближайшей
 * системе. В 2D и при reduced motion кадр статичный, управление то же. Режим необязательный.
 */
const { content, texts, locale, professionalUrl } = useSpaceContext();
const router = useRouter();
const progress = useProgressStore();
const sound = useSoundStore();
const { paints, shipLook } = useShipCosmetics();

const settings = useRenderSettings();
const isFlat = computed(() => settings.value.mode === RenderMode.FLAT);
const isAnimated = computed(() => !isFlat.value && !settings.value.reducedMotion);
const quiet = ButtonVariant.QUIET;
const scene = buildFlightScene(content.sectors);
const flightSystems: FlightSystem[] = scene.nodes.map((node) => ({
  id: node.id,
  position: { x: node.position.x, y: node.position.y },
}));
const chaseSystems = buildChaseSystems(flightSystems, getSystemName);

const { ship, courseId, arrivedId, nearestId, press, release, nudge, setCourse } = useShipFlight({
  systems: getFlightSystems,
  reducedMotion: settings.value.reducedMotion,
  onExit: handleExit,
  onScan: handleScan,
});

const { reading, charging, scan } = useShipScan({
  position: getShipPosition,
  systems: getFlightSystems,
  onFound: handleScanFound,
});

const scanAt = shallowRef<number | undefined>();

const padGlyphs: Record<FlightDirection, string> = {
  [FlightDirection.UP]: '▲',
  [FlightDirection.LEFT]: '◀',
  [FlightDirection.RIGHT]: '▶',
  [FlightDirection.DOWN]: '▼',
};

const header = computed(() => texts.planned.ship);

const labels = computed(() => ({
  pilot: texts.ship.pilotLabel,
  padLabel: texts.ship.padLabel,
  toMap: texts.ship.toMap,
  hint: isFlat.value || settings.value.reducedMotion ? texts.ship.hintFlat : texts.ship.hint,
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
  systems: chaseSystems,
  courseId: courseId.value,
  quality: settings.value.quality,
  animated: isAnimated.value,
  hull: hull.value,
  trail: shipLook.value.trail,
  scanAt: scanAt.value,
  ...(isFlat.value ? {} : { tag: { title: texts.ship.tagTitle, subtitle: tagSubtitle.value } }),
}));

/** Строка метки корабля: курс с расстоянием, система рядом или свободный полёт. */
const tagSubtitle = computed(() => {
  const target = flightSystems.find((system) => system.id === courseId.value);
  if (target !== undefined) {
    const distance = Math.hypot(
      target.position.x - ship.value.position.x,
      target.position.y - ship.value.position.y,
    );
    const name = getSystemName(target.id);
    return `${texts.ship.tagCourse} ${name} · ${(distance * 10).toFixed(1)} ${texts.ship.distanceUnit}`;
  }
  return status.value || texts.ship.freeFlight;
});

const radar = computed(() => ({
  title: texts.ship.radarTitle,
  summary: radarSummary.value,
  systems: chaseSystems,
  ship: { position: ship.value.position, heading: ship.value.heading },
  scanRadius: SCAN_RADIUS,
  ...(courseId.value === undefined ? {} : { courseId: courseId.value }),
}));

const radarSummary = computed(() => {
  const nearest = nearestId.value === undefined ? undefined : getSystemName(nearestId.value);
  return status.value || (nearest === undefined ? '' : `${texts.ship.nearest} ${nearest}`);
});

const padButtons = computed(() =>
  Object.values(FlightDirection).map((direction) => ({
    direction,
    glyph: padGlyphs[direction],
    label: texts.ship.pad[direction],
    classes: ['ship-screen__pad-button', `ship-screen__pad-button--${direction}`],
  })),
);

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

/** Строка для скринридера и HUD: куда летим или у какой системы стоим. */
const status = computed(() => {
  const course = findSector(courseId.value)?.name;
  if (course !== undefined) {
    return `${texts.ship.courseActive} ${course}`;
  }
  const arrived = findSector(arrivedId.value)?.name;
  return arrived === undefined ? '' : `${texts.ship.arrived} ${arrived}`;
});

/** «Данные сканера»: до скана — подсказка, после — система со ссылками или пустота. */
const readout = computed(() => getReadout(reading.value));

function getFlightSystems(): readonly FlightSystem[] {
  return flightSystems;
}

function getShipPosition(): FlightSystem['position'] {
  return ship.value.position;
}

function getSystemName(id: string): string {
  return findSector(id)?.name ?? id;
}

function findSector(id: string | undefined): Sector | undefined {
  return content.sectors.find((sector) => sector.id === id);
}

function getReadout(target: ScanTarget | undefined): {
  info: { eyebrow: string; title: string; lead: string; status?: string };
  path: string | undefined;
  professionalHref: string | undefined;
} {
  const { scan: scanTexts } = texts.ship;
  const eyebrow = scanTexts.eyebrow;
  const empty = { path: undefined, professionalHref: undefined };
  if (target === undefined) {
    return { info: { eyebrow, title: scanTexts.idleTitle, lead: scanTexts.idleText }, ...empty };
  }
  if (target.kind === ScanTargetKind.DEEP_SPACE) {
    const info = { eyebrow, title: scanTexts.deepSpaceTitle, lead: scanTexts.deepSpaceText };
    return { info, ...empty };
  }
  const sector = target.kind === ScanTargetKind.SYSTEM ? findSector(target.id) : undefined;
  if (sector === undefined) {
    return { info: { eyebrow, title: scanTexts.emptyTitle, lead: scanTexts.emptyText }, ...empty };
  }
  const professionalPath = getProfessionalPath({ name: RouteName.SECTOR, id: sector.id }, content);
  return {
    info: {
      eyebrow: `${eyebrow} / ${sector.topic}`,
      title: sector.name,
      lead: sector.summary,
      status: scanTexts.inRange,
    },
    path: getSectorPath(sector.id),
    professionalHref:
      sector.professionalSection === undefined
        ? undefined
        : buildProfessionalUrl(professionalUrl, locale, professionalPath),
  };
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

watch(arrivedId, handleArrived);
</script>

<style scoped src="./ShipScreen.css" />
