<template>
  <div
    ref="root"
    class="cinematic-layer"
    :style="veilStyle"
    aria-hidden="true"
    @pointerdown="handleSkip"
  >
    <ship-chase-view v-if="chase" v-bind="chase" />
    <div class="cinematic-layer__blackout" />
    <div class="cinematic-layer__bar cinematic-layer__bar--top" />
    <div class="cinematic-layer__bar cinematic-layer__bar--bottom" />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';

import { RenderMode } from '@modules/renderer';
import { findBackdrop, GalaxyBackdrop, SPACE_BACKDROPS } from '@modules/space-assets';

import { useSoundStore } from '../audio';
import { ShipChaseView } from '../chase';
import { useCinematicStore, useSpaceContext } from '../composables';
import { ShipPaint, useShipCosmetics } from '../cosmetics';
import { ProgressEventType, useProgressStore } from '../progress';
import { buildGalaxyAnchors, useRenderSettings } from '../scene';
import { CinematicPhase } from './cinematic.enums.ts';
import {
  buildCinematicFlight,
  buildCinematicSystems,
  buildMapRoute,
  getCinematicFrame,
  getCinematicVeil,
  getPhaseCue,
  getRevealCircle,
  getSkipTime,
} from './cinematic.utils.ts';
import type { CinematicFrame, CinematicOptions } from './cinematic.types.ts';

/**
 * Слой киношного перелёта (10.S9b, раскадровка 10.D9, прототип v3) поверх всего приложения: кадр
 * карты темнеет, дальше — вид из-за корабля (`ShipChaseView`), автопилот ведёт его по фазам
 * сценария. Маршрут меняется, как только кадр закрыт: экран станции монтируется под слоем, и его
 * фон догружается за время полёта; на прибытии он проступает кругом из точки схода. Ролик —
 * украшение и скрыт от скринридера: по прибытии фокус встаёт на заголовок станции, а оболочка
 * объявляет «Прибытие: …». Пропуск (10.S9c) — клик, любая клавиша или Esc: сразу прибытие; клавиши
 * на время ролика не доходят до экранов под ним. Повторный перелёт к посещённой станции короче,
 * Lite — без растяжения звёзд; на разгоне и торможении — звук (если включён).
 */
const cinematic = useCinematicStore();
const { content, texts } = useSpaceContext();
const router = useRouter();
const settings = useRenderSettings();
const { paints, shipLook } = useShipCosmetics();
const progress = useProgressStore();
const sound = useSoundStore();

const root = useTemplateRef<HTMLElement>('root');

const request = cinematic.request;
const backdrop = findBackdrop(SPACE_BACKDROPS, GalaxyBackdrop.SYSTEM);
const anchors = buildGalaxyAnchors(content.sectors, backdrop);
const aspect = backdrop === undefined ? 1 : backdrop.size.width / backdrop.size.height;
const options: CinematicOptions = {
  short:
    request !== undefined &&
    progress.checkRecorded(ProgressEventType.SECTOR_VISIT, request.targetId),
  lite: settings.value.mode === RenderMode.LITE,
};
const route = request && buildMapRoute(anchors, request.targetId, aspect, options);
const flight = route && buildCinematicFlight(route);
const systems = buildCinematicSystems(anchors, aspect, getSystemName);

const frame = shallowRef<CinematicFrame | undefined>(flight && getCinematicFrame(flight, 0));
const size = shallowRef({ width: 0, height: 0 });
let frameId = 0;
let startTime: number | undefined;
let skipRequested = false;
let navigation: Promise<unknown> | undefined;

/** Окраска корпуса — как в свободном полёте: заводская «Сталь» картинку не трогает. */
const hull = computed(() =>
  paints.value.some((paint) => paint.selected && paint.paint !== ShipPaint.BASE)
    ? shipLook.value.hull
    : undefined,
);

/** Вид с корабля — после старта на карте: на старте под темнеющим слоем ещё видна карта. */
const chase = computed(() => {
  const current = frame.value;
  if (current === undefined || current.phase === CinematicPhase.DEPART) {
    return null;
  }
  return {
    ship: current.ship,
    systems,
    courseId: request?.targetId,
    quality: settings.value.quality,
    animated: true,
    hull: hull.value,
    trail: shipLook.value.trail,
    fieldOfView: current.fieldOfView,
    stretch: current.stretch,
  };
});

const veilStyle = computed(() => {
  const veil = frame.value ? getCinematicVeil(frame.value) : { blackout: 1, bars: 0, reveal: 0 };
  const circle = getRevealCircle(size.value.width, size.value.height, veil.reveal);
  return {
    '--cinematic-blackout': String(veil.blackout),
    '--cinematic-bars': String(veil.bars),
    '--cinematic-reveal-x': `${circle.x}px`,
    '--cinematic-reveal-y': `${circle.y}px`,
    '--cinematic-reveal-inner': `${circle.inner}px`,
    '--cinematic-reveal-radius': `${circle.radius}px`,
  };
});

function getSystemName(id: string): string {
  return content.sectors.find((sector) => sector.id === id)?.name ?? id;
}

/** Смена маршрута — один раз: экран станции монтируется под закрытым кадром. */
function navigate(): Promise<unknown> {
  navigation ??= request ? router.push(request.path) : Promise.resolve();
  return navigation;
}

/** Фокус — на заголовок экрана станции: с него скринридер продолжает чтение. */
function focusHeading(): void {
  const heading = document.querySelector<HTMLElement>('#main h1');
  if (heading === null) {
    return;
  }
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

async function handleArrival(): Promise<void> {
  await navigate();
  await nextTick();
  focusHeading();
  const name = request ? getSystemName(request.targetId) : '';
  cinematic.finish(`${texts.galaxy.arrival}: ${name}`);
}

/** Пропуск: со следующего кадра время ролика — начало прибытия. */
function handleSkip(): void {
  skipRequested = true;
}

/** Любая клавиша, кроме одиночных модификаторов, — пропуск; экраны под слоем её не получают. */
function handleKeydown(event: KeyboardEvent): void {
  if (['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) {
    return;
  }
  event.preventDefault();
  event.stopImmediatePropagation();
  handleSkip();
}

/** Время ролика, с: после пропуска старт сдвигается так, что ролик сразу на прибытии. */
function getTime(now: number): number {
  startTime ??= now;
  const elapsed = (now - startTime) / 1000;
  if (!skipRequested || flight === undefined) {
    return elapsed;
  }
  skipRequested = false;
  const skipped = getSkipTime(flight, elapsed);
  startTime = now - skipped * 1000;
  return skipped;
}

/** Звук начала фазы: гул тяги и торможение; пропущенные фазы молчат. */
function playPhaseCue(next: CinematicFrame): void {
  const cue = getPhaseCue(frame.value?.phase, next.phase);
  if (cue !== undefined) {
    sound.play(cue);
  }
}

/** Кадр — чистая функция времени от старта: при любом FPS ролик кончается у цели. */
function handleTick(now: number): void {
  const time = getTime(now);
  if (root.value) {
    size.value = { width: root.value.clientWidth, height: root.value.clientHeight };
  }
  if (flight === undefined || time >= flight.duration) {
    void handleArrival();
    return;
  }
  const next = getCinematicFrame(flight, time);
  playPhaseCue(next);
  frame.value = next;
  if (frame.value.phase !== CinematicPhase.DEPART) {
    void navigate();
  }
  frameId = requestAnimationFrame(handleTick);
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown, { capture: true });
  frameId = requestAnimationFrame(handleTick);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown, { capture: true });
  cancelAnimationFrame(frameId);
});
</script>

<style scoped src="./CinematicLayer.css" />
