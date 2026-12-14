<template>
  <canvas ref="canvas" :class="classes" aria-hidden="true" />
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue';

import {
  buildPlaneLookup,
  getDrift,
  getLiveOffset,
  LITE_PIXEL_RATIO,
  LIVE_STRENGTH,
  LiveMode,
  loadLiveEngine,
  MAX_PIXEL_RATIO,
  SHIFT_SMOOTHING,
  stepShift,
  toOrientationTarget,
  toPointerTarget,
  toScreenShift,
} from '@modules/live-backdrop';
import type { LayerMask, LiveImages, LiveRenderer, LiveVector } from '@modules/live-backdrop';

import type { LiveBackdropEmits, LiveBackdropProps } from './LiveBackdrop.types.ts';

/**
 * Живой нарисованный фон (9.R16): WebGL-холст поверх `<img>` того же кадра. В «Полном» сцена
 * разложена на планы и сдвигается за мышью, наклоном устройства и медленным «дыханием» камеры;
 * в Lite — только живые детали. Холст грузится отдельным чанком и проявляется после первого
 * кадра; пауза при скрытой вкладке. Любая ошибка — `failed`, под холстом остаётся картинка.
 */
const props = defineProps<LiveBackdropProps>();
const emit = defineEmits<LiveBackdropEmits>();

const canvasElement = useTemplateRef<HTMLCanvasElement>('canvas');
const isReady = shallowRef(false);
let renderer: LiveRenderer | undefined;
let frameId: number | undefined;
let startTime = 0;
let shift: LiveVector = { x: 0, y: 0 };
let target: LiveVector = { x: 0, y: 0 };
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

/** Маска слоёв на CPU — один раз при загрузке: по ней метки HUD узнают свой план. */
function readMask(image: HTMLImageElement): LayerMask | undefined {
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) {
    return undefined;
  }
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

async function loadImages(): Promise<{ images: LiveImages; mask?: LayerMask }> {
  const { layers } = props;
  if (!isFull.value || !layers) {
    return { images: { room: await loadImage(props.src) } };
  }
  const [room, mask, plateMid, plateFar] = await Promise.all(
    [props.src, layers.mask, layers.plateMid, layers.plateFar].map(loadImage),
  );
  if (!room || !mask || !plateMid || !plateFar) {
    throw new Error('live backdrop: layers');
  }
  const pixels = readMask(mask);
  return {
    images: { room, layers: { mask, plateMid, plateFar } },
    ...(pixels ? { mask: pixels } : {}),
  };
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
  let offset: LiveVector = { x: 0, y: 0 };
  if (isFull.value) {
    shift = stepShift(shift, target, SHIFT_SMOOTHING);
    offset = getLiveOffset(shift, getDrift(time), LIVE_STRENGTH);
  }
  renderer.draw({
    width,
    height,
    originX: view.offsetX * ratio,
    originY: view.offsetY * ratio,
    scale: view.scale * ratio,
    imageWidth: size.width,
    imageHeight: size.height,
    offset,
    time,
    dust: isFull.value,
  });
  if (isFull.value) {
    emit('shift', toScreenShift(offset, size.width * view.scale, size.height * view.scale));
  }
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

function handlePointerMove(event: PointerEvent): void {
  target = toPointerTarget(event.clientX, event.clientY, window.innerWidth, window.innerHeight);
}

function handleOrientation(event: DeviceOrientationEvent): void {
  target = toOrientationTarget(event.gamma, event.beta);
}

/** Гироскоп без запроса разрешения (Android); iOS требует кнопку — её пока нет, там «дыхание». */
function checkFreeOrientation(): boolean {
  return (
    typeof DeviceOrientationEvent !== 'undefined' &&
    !('requestPermission' in DeviceOrientationEvent)
  );
}

function stop(): void {
  pause();
  canvasElement.value?.removeEventListener('webglcontextlost', handleContextLost);
  window.removeEventListener('pointermove', handlePointerMove);
  window.removeEventListener('deviceorientation', handleOrientation);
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
  let loaded: Awaited<ReturnType<typeof loadImages>>;
  try {
    renderer = canvas ? await createRenderer(canvas) : undefined;
    if (!canvas || !renderer) {
      if (!isDisposed) {
        emit('failed');
      }
      return;
    }
    loaded = await loadImages();
  } catch {
    fail();
    return;
  }
  if (isDisposed || !renderer) {
    return;
  }
  renderer.setImages(loaded.images);
  canvas.addEventListener('webglcontextlost', handleContextLost);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  if (isFull.value) {
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    if (checkFreeOrientation()) {
      window.addEventListener('deviceorientation', handleOrientation);
    }
  }
  emit('ready', loaded.mask ? buildPlaneLookup(loaded.mask) : undefined);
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
