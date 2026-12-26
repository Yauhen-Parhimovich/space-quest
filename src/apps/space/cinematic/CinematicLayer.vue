<template>
  <div ref="root" class="cinematic-layer" :style="veilStyle" aria-hidden="true">
    <ship-chase-view v-if="chase" v-bind="chase" />
    <div class="cinematic-layer__blackout" />
    <div class="cinematic-layer__bar cinematic-layer__bar--top" />
    <div class="cinematic-layer__bar cinematic-layer__bar--bottom" />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';

import { findBackdrop, GalaxyBackdrop, SPACE_BACKDROPS } from '@modules/space-assets';

import { ShipChaseView } from '../chase';
import { useCinematicStore, useSpaceContext } from '../composables';
import { ShipPaint, useShipCosmetics } from '../cosmetics';
import { buildGalaxyAnchors, useRenderSettings } from '../scene';
import { CinematicPhase } from './cinematic.enums.ts';
import {
  buildCinematicFlight,
  buildCinematicSystems,
  buildMapRoute,
  getCinematicFrame,
  getCinematicVeil,
  getRevealCircle,
} from './cinematic.utils.ts';
import type { CinematicFrame } from './cinematic.types.ts';

/**
 * Слой киношного перелёта (10.S9b, раскадровка 10.D9, прототип v3) поверх всего приложения: кадр
 * карты темнеет, дальше — вид из-за корабля (`ShipChaseView`), автопилот ведёт его по фазам
 * сценария. Маршрут меняется, как только кадр закрыт: экран станции монтируется под слоем, и его
 * фон догружается за время полёта; на прибытии он проступает кругом из точки схода. Ролик —
 * украшение и скрыт от скринридера: по прибытии фокус встаёт на заголовок станции, а оболочка
 * объявляет «Прибытие: …».
 */
const cinematic = useCinematicStore();
const { content, texts } = useSpaceContext();
const router = useRouter();
const settings = useRenderSettings();
const { paints, shipLook } = useShipCosmetics();

const root = useTemplateRef<HTMLElement>('root');

const request = cinematic.request;
const backdrop = findBackdrop(SPACE_BACKDROPS, GalaxyBackdrop.SYSTEM);
const anchors = buildGalaxyAnchors(content.sectors, backdrop);
const aspect = backdrop === undefined ? 1 : backdrop.size.width / backdrop.size.height;
const route = request && buildMapRoute(anchors, request.targetId, aspect);
const flight = route && buildCinematicFlight(route);
const systems = buildCinematicSystems(anchors, aspect, getSystemName);

const frame = shallowRef<CinematicFrame | undefined>(flight && getCinematicFrame(flight, 0));
const size = shallowRef({ width: 0, height: 0 });
let frameId = 0;
let startTime: number | undefined;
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

/** Кадр — чистая функция времени от старта: при любом FPS ролик кончается у цели. */
function handleTick(now: number): void {
  startTime ??= now;
  const time = (now - startTime) / 1000;
  if (root.value) {
    size.value = { width: root.value.clientWidth, height: root.value.clientHeight };
  }
  if (flight === undefined || time >= flight.duration) {
    void handleArrival();
    return;
  }
  frame.value = getCinematicFrame(flight, time);
  if (frame.value.phase !== CinematicPhase.DEPART) {
    void navigate();
  }
  frameId = requestAnimationFrame(handleTick);
}

onMounted(() => {
  frameId = requestAnimationFrame(handleTick);
});

onBeforeUnmount(() => {
  cancelAnimationFrame(frameId);
});
</script>

<style scoped src="./CinematicLayer.css" />
