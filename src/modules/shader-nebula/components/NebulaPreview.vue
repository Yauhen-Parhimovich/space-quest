<template>
  <div class="nebula-preview">
    <p v-if="isFailed" class="nebula-preview__note dq-body-sm" role="status">
      {{ labels.unsupported }}
    </p>
    <canvas
      v-else
      ref="canvasElement"
      class="nebula-preview__canvas"
      role="img"
      :aria-label="labels.canvas"
    />
    <p class="nebula-preview__note dq-caption">{{ samplesLabel }}</p>
    <p v-if="isReduced" class="nebula-preview__note dq-caption">{{ labels.reducedMotion }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue';

import { createNebulaRenderer } from '../engine';
import { MAX_PIXEL_RATIO, START_PHASE } from '../model';
import type { NebulaRenderer } from '../engine';
import type { NebulaPreviewProps } from './NebulaPreview.types.ts';

/**
 * Холст туманности. Фаза копится по кадрам, поэтому смена скорости не дёргает картинку. Цикл
 * кадров идёт, только пока есть что двигать: при нулевой скорости, в скрытой вкладке и при
 * `prefers-reduced-motion` рисуется один кадр на каждое изменение настроек или размера.
 */
const { output, labels } = defineProps<NebulaPreviewProps>();

const canvasElement = useTemplateRef<HTMLCanvasElement>('canvasElement');
const isFailed = shallowRef(false);
const isReduced = shallowRef(false);

/** Дольше этого кадр не шагает: после паузы туманность продолжает течь, а не прыгает. */
const maxFrameSeconds = 0.1;

let renderer: NebulaRenderer | undefined;
let resizeObserver: ResizeObserver | undefined;
let motionQuery: MediaQueryList | undefined;
let frameId: number | undefined;
let lastTime: number | undefined;
let phase = START_PHASE;

const samplesLabel = computed(() => `${labels.samples}: ${output.noiseSamples}`);

function checkMoving(): boolean {
  return output.speed > 0 && !isReduced.value && !document.hidden;
}

function handleFrame(now: number): void {
  frameId = undefined;
  const canvas = canvasElement.value;
  if (!canvas || !renderer) {
    return;
  }
  const isMoving = checkMoving();
  if (isMoving && lastTime !== undefined) {
    phase += Math.min((now - lastTime) / 1000, maxFrameSeconds) * output.speed;
  }
  lastTime = isMoving ? now : undefined;

  const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
  const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  renderer.draw({ width, height, phase, output });
  if (isMoving) {
    requestFrame();
  }
}

function requestFrame(): void {
  if (renderer && frameId === undefined) {
    frameId = requestAnimationFrame(handleFrame);
  }
}

function handleMotionChange(): void {
  isReduced.value = motionQuery?.matches ?? false;
  requestFrame();
}

function stop(): void {
  if (frameId !== undefined) {
    cancelAnimationFrame(frameId);
    frameId = undefined;
  }
  resizeObserver?.disconnect();
  motionQuery?.removeEventListener('change', handleMotionChange);
  document.removeEventListener('visibilitychange', requestFrame);
  canvasElement.value?.removeEventListener('webglcontextlost', handleContextLost);
  renderer?.dispose();
  renderer = undefined;
}

function handleContextLost(): void {
  stop();
  isFailed.value = true;
}

function start(): void {
  const canvas = canvasElement.value;
  renderer = canvas ? createNebulaRenderer(canvas) : undefined;
  if (!canvas || !renderer) {
    isFailed.value = true;
    return;
  }
  canvas.addEventListener('webglcontextlost', handleContextLost);
  document.addEventListener('visibilitychange', requestFrame);
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  motionQuery.addEventListener('change', handleMotionChange);
  handleMotionChange();
  // Наблюдатель срабатывает и сразу после подписки — первый кадр рисуется по нему.
  resizeObserver = new ResizeObserver(requestFrame);
  resizeObserver.observe(canvas);
}

watch(() => output, requestFrame);

onMounted(start);

onBeforeUnmount(stop);
</script>

<style scoped src="./NebulaPreview.css" />
