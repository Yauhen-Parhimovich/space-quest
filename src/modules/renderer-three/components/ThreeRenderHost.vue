<template>
  <div ref="root" :class="rootClasses" @keydown.esc="handleSkip">
    <canvas ref="canvas" class="three-render-host__canvas" aria-hidden="true" />
    <ul
      ref="list"
      class="three-render-host__nodes"
      :aria-label="label"
      @keydown="handleKeydown"
      @pointerdown.self="handleSkip"
    >
      <li
        v-for="(node, index) in nodes"
        :key="node.id"
        class="three-render-host__item"
        :data-node-id="node.id"
      >
        <button
          type="button"
          :class="node.classes"
          :aria-current="node.current"
          :tabindex="node.tabindex"
          @focus="handleFocus(index)"
          @click="handleSelect(node.id)"
        >
          <span class="three-render-host__hit" aria-hidden="true" />
          <span class="three-render-host__label">{{ node.label }}</span>
        </button>
      </li>
    </ul>
    <div class="three-render-host__overlay">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue';

import {
  CameraTransition,
  getCameraTransition,
  getNextNodeIndex,
  RenderErrorCode,
  RenderMode,
  toRenderError,
} from '@modules/renderer';
import type { CameraRequest, QualityPreset } from '@modules/renderer';

import { getEffectiveQuality, getFlightDuration, getLowerQuality, getThreeQuality } from '../core';
import { THREE_PALETTE } from '../model';
import { createThreeStage } from '../stage';
import { getQualityLimit, setQualityLimit } from './qualityLimit.ts';
import type { ProjectedNode, ThreeStage } from '../model';
import type {
  ThreeRenderHostEmits,
  ThreeRenderHostProps,
  ThreeRenderHostSlots,
} from './ThreeRenderHost.types.ts';

/**
 * 3D-реализация render host на Three.js. Холст — только картинка (`aria-hidden`): каждый объект
 * сцены — настоящая HTML-кнопка поверх холста, её положение обновляется проекцией после каждого
 * кадра, поэтому клавиатура, скринридер и клики работают так же, как в 2D. Без WebGL сцена не
 * создаётся и испускается `error` — приложение переключается на следующий режим. Перелёт
 * камеры можно пропустить: Escape или нажатие на пустое место сцены — камера сразу у цели.
 * Медленный перелёт снижает качество на ступень — для этой сцены и следующих во вкладке.
 */
const { scene, label, camera, quality, reducedMotion, ship } = defineProps<ThreeRenderHostProps>();

const emit = defineEmits<ThreeRenderHostEmits>();

defineSlots<ThreeRenderHostSlots>();

const root = useTemplateRef<HTMLElement>('root');
const canvas = useTemplateRef<HTMLCanvasElement>('canvas');
const list = useTemplateRef<HTMLElement>('list');
const focusIndex = shallowRef<number | undefined>();
const qualityLimit = shallowRef<QualityPreset | undefined>(getQualityLimit());

let stage: ThreeStage | undefined;
let resizeObserver: ResizeObserver | undefined;

const effectiveQuality = computed(() => getEffectiveQuality(quality, qualityLimit.value));

const sceneKey = computed(() => `${scene.kind}:${scene.focusId ?? ''}:${scene.view ?? ''}`);

const rootClasses = computed(() => [
  'three-render-host',
  { 'three-render-host--reduced-motion': reducedMotion },
]);

/** Tab stop сцены: последний сфокусированный объект, иначе цель камеры, иначе первый. */
const activeIndex = computed(() => {
  const targetIndex = scene.nodes.findIndex((node) => node.id === camera.targetId);
  return focusIndex.value ?? Math.max(targetIndex, 0);
});

const nodes = computed(() =>
  scene.nodes.map((node, index) => {
    const isTarget = node.id === camera.targetId;
    return {
      id: node.id,
      label: node.label,
      classes: [
        'three-render-host__node',
        `three-render-host__node--${node.kind}`,
        { 'three-render-host__node--target': isTarget },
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

/** Пропуск перелёта; `flight-done` придёт из `focusCamera`, как после обычного прибытия. */
function handleSkip(): void {
  stage?.skipFlight();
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

/** Кнопки следуют за объектами: стили пишутся напрямую, без перерисовки Vue на каждый кадр. */
function handleFrame(projected: readonly ProjectedNode[]): void {
  const items = list.value?.querySelectorAll<HTMLElement>('[data-node-id]') ?? [];
  for (const item of items) {
    const point = projected.find((node) => node.id === item.dataset['nodeId']);
    if (point) {
      item.style.setProperty('--three-x', `${point.x}%`);
      item.style.setProperty('--three-y', `${point.y}%`);
    }
  }
}

function handleContextLost(): void {
  emit('error', { code: RenderErrorCode.CONTEXT_LOST, message: 'WebGL context was not restored' });
}

/** Ступень ниже уже нет — остаёмся на `low`: 3D всё ещё работает, просто медленнее цели. */
function handleSlowFrames(): void {
  const lower = getLowerQuality(effectiveQuality.value);
  if (lower !== undefined) {
    setQualityLimit(lower);
    qualityLimit.value = lower;
  }
}

function handleResize(): void {
  const element = root.value;
  if (element) {
    stage?.resize(element.clientWidth, element.clientHeight);
  }
}

/**
 * Новая сцена и первый показ — без перелёта; дальше камера летит, если разрешено. `report` —
 * сообщать ли о прибытии: пересоздание сцены ради качества камеру не двигает.
 */
async function focusCamera(instant: boolean, report = true): Promise<void> {
  if (stage === undefined) {
    return;
  }
  const transition = instant
    ? CameraTransition.CUT
    : getCameraTransition(camera, RenderMode.FULL, reducedMotion);
  const request: CameraRequest = { ...camera, transition };
  const arrived = await stage.focus(camera.targetId, getFlightDuration(transition));
  if (arrived && report) {
    emit('flight-done', request);
  }
}

function startStage(report = true): void {
  if (canvas.value === null) {
    return;
  }
  try {
    stage = createThreeStage({
      canvas: canvas.value,
      quality: getThreeQuality(effectiveQuality.value),
      palette: THREE_PALETTE,
      onFrame: handleFrame,
      onContextLost: handleContextLost,
      onSlowFrames: handleSlowFrames,
    });
  } catch (cause) {
    emit('error', toRenderError(cause, RenderErrorCode.UNSUPPORTED));
    return;
  }
  stage.setScene(scene);
  stage.setShip(ship);
  handleResize();
  emit('ready', RenderMode.FULL);
  void focusCamera(true, report);
}

function stopStage(): void {
  stage?.dispose();
  stage = undefined;
}

function handleSceneChange(): void {
  focusIndex.value = undefined;
  stage?.setScene(scene);
  void focusCamera(true);
}

/** Корабль двигается каждый кадр: меняется только его меш, сцена остаётся. */
function handleShipChange(): void {
  stage?.setShip(ship);
}

function handleTargetChange(): void {
  void focusCamera(false);
}

/** Сглаживание задаётся при создании WebGL-контекста, поэтому смена качества пересоздаёт сцену. */
function handleQualityChange(): void {
  stopStage();
  startStage(false);
}

watch(sceneKey, handleSceneChange);
watch(() => camera.targetId, handleTargetChange);
watch(() => ship, handleShipChange);
watch(effectiveQuality, handleQualityChange);

onMounted(() => {
  startStage();
  if (typeof ResizeObserver !== 'undefined' && root.value) {
    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(root.value);
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  stopStage();
});
</script>

<style scoped src="./ThreeRenderHost.css" />
