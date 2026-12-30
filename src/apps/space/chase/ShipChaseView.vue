<template>
  <div ref="root" class="ship-chase-view">
    <canvas ref="canvas" class="ship-chase-view__canvas" aria-hidden="true" />
    <p v-if="tag" :class="tagClasses" :style="tagStyle">
      <span class="ship-chase-view__tag-title">{{ tag.title }}</span>
      <span class="ship-chase-view__tag-subtitle">{{ tag.subtitle }}</span>
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue';

import { QualityPreset } from '@modules/renderer';

import { SHIP_MAX_SPEED } from '../flight';
import {
  CAMERA_BANK_LIMIT,
  CAMERA_THRUST_ZOOM,
  FIELD_DRIFT_SPEED,
  FIELD_FLIGHT_SPEED,
  SHIP_TAG_POINT,
} from './chase.constants.ts';
import { drawChaseFrame } from './chase.draw.ts';
import {
  createField,
  createRandom,
  easeTowards,
  getAngleDelta,
  getChaseLayout,
  moveField,
} from './chase.utils.ts';
import { useChaseImages } from './useChaseImages.ts';
import type { ChaseCamera, ChasePalette } from './chase.types.ts';
import type { ShipChaseViewProps } from './ShipChaseView.types.ts';

/**
 * Полёт за кораблём слоями (9.R10): холст 2D на весь слой сцены — небо по курсу, станции впереди,
 * пыль и астероиды навстречу, корабль DQ-01 с шлейфом. Камера — за кораблём: лёгкий крен на
 * поворотах, приближение на тяге. Без анимации (2D, reduced motion) кадр статичный и
 * перерисовывается только при смене положения, размера или загрузке картинок. Холст — украшение:
 * смысл (где корабль, что рядом) несут радар, сканер и ряд курса.
 */
const props = defineProps<ShipChaseViewProps>();

/** Зерно поля: одинаковый статичный кадр на снимках экранов. */
const fieldSeed = 9010;
const maxPixelRatio = 2;
const maxFrameSeconds = 0.05;

const root = useTemplateRef<HTMLElement>('root');
const canvas = useTemplateRef<HTMLCanvasElement>('canvas');
const size = shallowRef({ width: 0, height: 0 });

const { images, version } = useChaseImages(props.quality, getHull);
const random = createRandom(fieldSeed);
let isLightField = props.quality === QualityPreset.LOW;
let field = createField(random, isLightField);
const camera: ChaseCamera = { bank: 0, zoom: 1, thrust: 0, turn: 0 };
let palette: ChasePalette = {
  accent: '#3dd9ff',
  select: '#ff9e42',
  text: '#c8e1ff',
  font: 'monospace',
};
let context: CanvasRenderingContext2D | null = null;
let observer: ResizeObserver | undefined;
let frame = 0;
let lastTime: number | undefined;
let lastHeading = props.ship.heading;

/** Портретный кадр: метка — под кораблём слева (макет 1:55), иначе — выноской над корпусом. */
const isPortrait = computed(() => size.value.height > size.value.width);

const tagClasses = computed(() => ({
  'ship-chase-view__tag': true,
  'ship-chase-view__tag--below': isPortrait.value,
}));

const tagStyle = computed(() => {
  const layout = getChaseLayout(size.value.width, size.value.height);
  if (isPortrait.value) {
    return {
      left: `${layout.shipX + layout.shipWidth * 0.08}px`,
      top: `${layout.shipY + layout.shipHeight}px`,
    };
  }
  return {
    left: `${layout.shipX + SHIP_TAG_POINT.u * layout.shipWidth}px`,
    top: `${layout.shipY + SHIP_TAG_POINT.v * layout.shipHeight}px`,
  };
});

function getHull(): string | undefined {
  return props.hull;
}

function getSpeed(): number {
  const { velocity } = props.ship;
  return Math.min(Math.hypot(velocity.x, velocity.y) / SHIP_MAX_SPEED, 1);
}

/** Цвета и шрифт HUD из токенов темы: холст не видит CSS-переменных сам. */
function readPalette(element: HTMLElement): ChasePalette {
  const style = getComputedStyle(element);
  function read(name: string, fallback: string): string {
    return style.getPropertyValue(name).trim() || fallback;
  }
  return {
    accent: read('--dq-color-accent-base', palette.accent),
    select: read('--dq-color-select-base', palette.select),
    text: read('--dq-color-text-muted', palette.text),
    font: read('--dq-font-family-mono', palette.font),
  };
}

function draw(time: number): void {
  if (!context || size.value.width === 0) {
    return;
  }
  const ratio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  drawChaseFrame(context, {
    ...size.value,
    ship: props.ship,
    speed: getSpeed(),
    systems: props.systems,
    courseId: props.courseId,
    camera,
    field,
    images,
    palette,
    trail: Boolean(props.trail),
    time,
    animated: props.animated,
    scanAt: props.scanAt,
    fieldOfView: props.fieldOfView ?? 1,
    stretch: props.stretch ?? 0,
  });
}

/** Живой кадр: камера догоняет тягу и поворот, поле летит навстречу. */
function handleFrame(time: number): void {
  const seconds = lastTime === undefined ? 0 : Math.min((time - lastTime) / 1000, maxFrameSeconds);
  lastTime = time;
  const speed = getSpeed();
  const turn = seconds > 0 ? getAngleDelta(props.ship.heading, lastHeading) / seconds : 0;
  lastHeading = props.ship.heading;
  camera.thrust = easeTowards(camera.thrust, speed > 0.02 ? 0.4 + 0.6 * speed : 0, 6, seconds);
  camera.turn = easeTowards(camera.turn, Math.max(-3, Math.min(3, turn)), 4, seconds);
  camera.bank = Math.max(-CAMERA_BANK_LIMIT, Math.min(CAMERA_BANK_LIMIT, camera.turn * 0.9));
  camera.zoom = easeTowards(camera.zoom, 1 + CAMERA_THRUST_ZOOM * camera.thrust, 1.5, seconds);
  const fieldSpeed = FIELD_DRIFT_SPEED + speed * FIELD_FLIGHT_SPEED;
  field = {
    rocks: moveField(field.rocks, random, fieldSpeed, turn, seconds),
    dust: moveField(field.dust, random, fieldSpeed, turn, seconds),
  };
  draw(time);
  frame = requestAnimationFrame(handleFrame);
}

function handleResize(entries: ResizeObserverEntry[]): void {
  const entry = entries[0];
  const element = canvas.value;
  if (!entry || !element) {
    return;
  }
  const { width, height } = entry.contentRect;
  const ratio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
  element.width = Math.round(width * ratio);
  element.height = Math.round(height * ratio);
  // Узкий экран — вдвое меньше частиц, как на `low`.
  const light = props.quality === QualityPreset.LOW || height > width;
  if (light !== isLightField) {
    isLightField = light;
    field = createField(createRandom(fieldSeed), light);
  }
  size.value = { width, height };
  draw(performance.now());
}

/** Статичный кадр перерисовывается по событию: корабль сдвинулся, курс сменился, картинка пришла. */
function handleStaticChange(): void {
  if (!props.animated) {
    draw(performance.now());
  }
}

watch(
  () => [props.ship, props.courseId, props.hull, props.trail, version.value],
  handleStaticChange,
);

onMounted(() => {
  const element = canvas.value;
  context = element?.getContext('2d') ?? null;
  if (root.value) {
    palette = readPalette(root.value);
    observer = new ResizeObserver(handleResize);
    observer.observe(root.value);
  }
  if (props.animated) {
    frame = requestAnimationFrame(handleFrame);
  }
});

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  observer?.disconnect();
});
</script>

<style scoped src="./ShipChaseView.css" />
