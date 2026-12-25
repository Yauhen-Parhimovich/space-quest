<template>
  <canvas ref="canvas" :class="classes" aria-hidden="true" />
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue';

import {
  LITE_PIXEL_RATIO,
  LiveMode,
  loadLiveEngine,
  MAX_PIXEL_RATIO,
} from '@modules/live-backdrop';
import type { LiveImages, LiveRenderer } from '@modules/live-backdrop';

import type { LiveBackdropEmits, LiveBackdropProps } from './LiveBackdrop.types.ts';

/**
 * Живой нарисованный фон (9.R16): WebGL-холст поверх `<img>` того же кадра, сцена стоит на месте.
 * В «Полном» детали знают план точки по маске и летит пыль; в Lite — детали без маски. Холст грузится отдельным чанком и проявляется после первого
 * кадра; пауза при скрытой вкладке. Любая ошибка — `failed`, под холстом остаётся картинка.
 */
const props = defineProps<LiveBackdropProps>();
const emit = defineEmits<LiveBackdropEmits>();

const canvasElement = useTemplateRef<HTMLCanvasElement>('canvas');
const isReady = shallowRef(false);
let renderer: LiveRenderer | undefined;
let frameId: number | undefined;
let startTime = 0;
let isDisposed = false;

const isFull = computed(() => props.mode === LiveMode.FULL);

const classes = computed(() => ({ 'live-backdrop': true, 'live-backdrop--ready': isReady.value }));

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.addEventListener('load', () => {
      resolve(image);
    });
    image.addEventListener('error', () => {
      reject(new Error(`live backdrop: ${src}`));
    });
    image.src = src;
  });
}

async function loadImages(): Promise<LiveImages> {
  const { mask } = props;
  if (!isFull.value || !mask) {
    return { room: await loadImage(props.src) };
  }
  const [room, maskImage] = await Promise.all([loadImage(props.src), loadImage(mask)]);
  return { room, mask: maskImage };
}

function getPixelRatio(): number {
  const limit = isFull.value ? MAX_PIXEL_RATIO : LITE_PIXEL_RATIO;
  return Math.min(window.devicePixelRatio || 1, limit);
}

function handleFrame(now: number): void {
  frameId = requestAnimationFrame(handleFrame);
  const canvas = canvasElement.value;
  if (!canvas || !renderer) {
    return;
  }
  const ratio = getPixelRatio();
  const width = Math.round(props.area.width * ratio);
  const height = Math.round(props.area.height * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const time = (now - startTime) / 1000;
  const { view, size } = props;
  renderer.draw({
    width,
    height,
    originX: view.offsetX * ratio,
    originY: view.offsetY * ratio,
    scale: view.scale * ratio,
    imageWidth: size.width,
    imageHeight: size.height,
    time,
    dust: isFull.value,
  });
  isReady.value = true;
}

function resume(): void {
  if (frameId === undefined && renderer && !document.hidden) {
    frameId = requestAnimationFrame(handleFrame);
  }
}

function pause(): void {
  if (frameId !== undefined) {
    cancelAnimationFrame(frameId);
    frameId = undefined;
  }
}

function handleVisibilityChange(): void {
  if (document.hidden) {
    pause();
  } else {
    resume();
  }
}

function stop(): void {
  pause();
  canvasElement.value?.removeEventListener('webglcontextlost', handleContextLost);
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  renderer?.dispose();
  renderer = undefined;
}

function fail(): void {
  stop();
  emit('failed');
}

function handleContextLost(): void {
  fail();
}

/** Шейдер сцены и контекст — до загрузки картинок: нет WebGL — статика сразу. */
async function createRenderer(canvas: HTMLCanvasElement): Promise<LiveRenderer | undefined> {
  const engine = await loadLiveEngine();
  const source = engine.buildFragmentShader(props.backdrop);
  return source === undefined || isDisposed
    ? undefined
    : engine.createLiveRenderer(canvas, source, props.effects);
}

async function start(): Promise<void> {
  const canvas = canvasElement.value;
  let images: LiveImages;
  try {
    renderer = canvas ? await createRenderer(canvas) : undefined;
    if (!canvas || !renderer) {
      if (!isDisposed) {
        emit('failed');
      }
      return;
    }
    images = await loadImages();
  } catch {
    fail();
    return;
  }
  if (isDisposed || !renderer) {
    return;
  }
  renderer.setImages(images);
  canvas.addEventListener('webglcontextlost', handleContextLost);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  startTime = performance.now();
  resume();
}

onMounted(() => {
  void start();
});

onBeforeUnmount(() => {
  isDisposed = true;
  stop();
});
</script>

<style scoped src="./LiveBackdrop.css" />
