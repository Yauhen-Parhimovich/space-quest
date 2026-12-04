<template>
  <div :class="rootClasses">
    <transition name="flat-render-host-scene" mode="out-in" :css="animated">
      <div :key="sceneKey" :class="sceneClasses">
        <svg
          class="flat-render-host__sky"
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          focusable="false"
        >
          <circle
            v-for="star in stars"
            :key="star.id"
            class="flat-render-host__star"
            :cx="star.x"
            :cy="star.y"
            :r="star.r"
          />
        </svg>
        <svg
          v-if="hasRoutes"
          class="flat-render-host__sky"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <line
            v-for="segment in routes"
            :key="segment.id"
            class="flat-render-host__route"
            :x1="segment.from.x"
            :y1="segment.from.y"
            :x2="segment.to.x"
            :y2="segment.to.y"
          />
        </svg>
        <span v-if="hasBody" class="flat-render-host__body" aria-hidden="true" />
        <span
          v-for="light in bayLights"
          :key="light.id"
          :class="light.classes"
          :style="light.style"
          aria-hidden="true"
        />
        <span
          v-if="hasBeacon"
          class="flat-render-host__beacon"
          :style="beaconStyle"
          aria-hidden="true"
        />
        <ul ref="list" class="flat-render-host__nodes" :aria-label="label" @keydown="handleKeydown">
          <li
            v-for="(node, index) in nodes"
            :key="node.id"
            class="flat-render-host__item"
            :style="node.style"
          >
            <button
              type="button"
              :class="node.classes"
              :aria-current="node.current"
              :tabindex="node.tabindex"
              @focus="handleFocus(index)"
              @click="handleSelect(node.id)"
            >
              <span class="flat-render-host__marker" aria-hidden="true" />
              <span class="flat-render-host__label">{{ node.label }}</span>
            </button>
          </li>
        </ul>
        <span
          v-if="hasTrail"
          class="flat-render-host__trail"
          :style="shipStyle"
          aria-hidden="true"
        />
        <span v-if="hasShip" class="flat-render-host__ship" :style="shipStyle" aria-hidden="true" />
      </div>
    </transition>
    <div class="flat-render-host__overlay">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, shallowRef, useTemplateRef, watch } from 'vue';

import {
  buildRouteSegments,
  buildStarfield,
  getCameraTransition,
  getNextNodeIndex,
  toFlatPoint,
} from '../core';
import { RenderMode, SceneKind } from '../model';
import type {
  FlatRenderHostEmits,
  FlatRenderHostProps,
  FlatRenderHostSlots,
} from './FlatRenderHost.types.ts';

/**
 * 2D-реализация render host — эталон и финальный fallback: SVG-фон (звёзды, маршруты) и HTML-кнопки
 * объектов поверх него, поэтому сцена доступна с клавиатуры и скринридеру без WebGL. Камера в 2D
 * не летает: цель подсвечивается мгновенно (`cut`), смена сцены — короткое затухание, которое
 * отключается при reduced motion. Корабль свободного полёта — декоративный треугольник поверх
 * объектов, его положение, окраску и след задаёт приложение. Огни станции — точки по бокам тела
 * (отсеки чередуются слева и справа) и маяк в центре. Ошибок отрисовки у 2D нет — `error` не испускается.
 */
const { scene, label, camera, quality, reducedMotion, ship } = defineProps<FlatRenderHostProps>();

const emit = defineEmits<FlatRenderHostEmits>();

defineSlots<FlatRenderHostSlots>();

const list = useTemplateRef<HTMLElement>('list');
const focusIndex = shallowRef<number | undefined>();

const animated = computed(() => !reducedMotion);

const sceneKey = computed(() => `${scene.kind}:${scene.focusId ?? ''}:${scene.view ?? ''}`);

const rootClasses = computed(() => [
  'flat-render-host',
  { 'flat-render-host--reduced-motion': reducedMotion },
]);

const sceneClasses = computed(() => [
  'flat-render-host__scene',
  `flat-render-host__scene--${scene.kind}`,
]);

const hasBody = computed(() => scene.kind !== SceneKind.GALAXY);

const stars = computed(() => buildStarfield(quality));

const routes = computed(() =>
  scene.kind === SceneKind.GALAXY ? buildRouteSegments(scene.nodes) : [],
);

const hasRoutes = computed(() => routes.value.length > 0);

const hasShip = computed(() => ship !== undefined);

const hasTrail = computed(() => ship?.trail === true);

/** Корабль — точка карты, как объекты, поворот по курсу и окраска корпуса, если задана. */
const shipStyle = computed(() => {
  if (ship === undefined) {
    return {};
  }
  const point = toFlatPoint(ship.position);
  const style: Record<string, string> = {
    '--flat-x': `${point.x}%`,
    '--flat-y': `${point.y}%`,
    '--flat-heading': `${ship.heading}rad`,
  };
  if (ship.hull !== undefined) {
    style['--flat-hull'] = ship.hull;
  }
  return style;
});

/** Огни есть только у станции: другие сцены их не рисуют, даже если описание их несёт. */
const stationLights = computed(() => (scene.kind === SceneKind.STATION ? scene.lights : undefined));

const bayLights = computed(() =>
  (stationLights.value?.bays ?? []).map((color, index) => ({
    id: index,
    classes: [
      'flat-render-host__bay',
      index % 2 === 0 ? 'flat-render-host__bay--left' : 'flat-render-host__bay--right',
    ],
    style: { '--flat-light': color },
  })),
);

const hasBeacon = computed(() => stationLights.value?.beacon !== undefined);

const beaconStyle = computed(() => ({ '--flat-light': stationLights.value?.beacon ?? '' }));

/** Tab stop сцены: последний сфокусированный объект, иначе цель камеры, иначе первый. */
const activeIndex = computed(() => {
  const targetIndex = scene.nodes.findIndex((node) => node.id === camera.targetId);
  return focusIndex.value ?? Math.max(targetIndex, 0);
});

const nodes = computed(() =>
  scene.nodes.map((node, index) => {
    const point = toFlatPoint(node.position);
    const isTarget = node.id === camera.targetId;
    return {
      id: node.id,
      label: node.label,
      style: { '--flat-x': `${point.x}%`, '--flat-y': `${point.y}%` },
      classes: [
        'flat-render-host__node',
        `flat-render-host__node--${node.kind}`,
        { 'flat-render-host__node--target': isTarget },
      ],
      current: isTarget ? ('location' as const) : undefined,
      tabindex: index === activeIndex.value ? 0 : -1,
    };
  }),
);

function handleFocus(index: number): void {
  focusIndex.value = index;
}

function handleSelect(id: string): void {
  emit('select', id);
}

function handleKeydown(event: KeyboardEvent): void {
  const target = getNextNodeIndex(event.key, activeIndex.value, scene.nodes.length);
  if (target === undefined) {
    return;
  }
  event.preventDefault();
  focusIndex.value = target;
  list.value?.querySelectorAll<HTMLButtonElement>('button')[target]?.focus();
}

/** В 2D смена камеры мгновенная: сообщаем о прибытии после перерисовки. */
async function handleCameraChange(): Promise<void> {
  await nextTick();
  emit('flight-done', {
    ...camera,
    transition: getCameraTransition(camera, RenderMode.FLAT, reducedMotion),
  });
}

/** Новая сцена — новый набор объектов: tab stop снова определяется камерой. */
function handleSceneChange(): void {
  focusIndex.value = undefined;
}

watch(() => [camera.targetId, sceneKey.value], handleCameraChange);
watch(sceneKey, handleSceneChange);

onMounted(() => {
  emit('ready', RenderMode.FLAT);
  void handleCameraChange();
});
</script>

<style scoped src="./FlatRenderHost.css" />
