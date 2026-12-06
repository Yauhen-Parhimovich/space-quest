<template>
  <div ref="root" :class="classes">
    <img
      v-if="isShown"
      class="painted-backdrop__image"
      :src="src"
      :style="imageStyle"
      alt=""
      aria-hidden="true"
      decoding="async"
      @load="handleLoad"
      @error="handleError"
    />
    <div v-if="hasOverlay" class="painted-backdrop__overlay">
      <slot name="overlay" :project="project" />
    </div>
    <div
      v-if="hasAnchors"
      class="painted-backdrop__anchors"
      :role="anchorsRole"
      :aria-label="anchorsLabel"
    >
      <div
        v-for="item in placedAnchors"
        :key="item.anchor.id"
        class="painted-backdrop__anchor"
        :role="anchorRole"
        :style="item.style"
      >
        <slot name="anchor" :anchor="item.anchor" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue';

import { QualityPreset } from '@modules/renderer';
import {
  AssetKind,
  AssetTier,
  checkPointInArea,
  findAsset,
  findBackdrop,
  getAssetUrl,
  getBackdropView,
  SPACE_ASSETS,
  SPACE_BACKDROPS,
  toScreenPoint,
} from '@modules/renderer-three';
import type { FramePoint, PixelSize, ScreenPoint } from '@modules/renderer-three';

import type {
  PaintedBackdropEmits,
  PaintedBackdropProps,
  PaintedBackdropSlots,
} from './PaintedBackdrop.types.ts';

/**
 * Нарисованный фон экрана (сцена-гибрид этапа 9.R): картинка из реестра в кадре макета, покрывает
 * область без полос, на узком экране держит фокус ближе к центру. Метки HUD встают по карте точек
 * и пересчитываются при смене размера; метка вне кадра не показывается. Пока картинка грузится —
 * тёмный фон-заглушка, ошибка — событие `failed`: экран показывает процедурный вид.
 * `anchorsLabel` делает метки именованным списком; слот `overlay` — живой слой поверх кадра
 * (дуга перелёта), точки кадра он переводит в пиксели через `project`.
 */
const props = defineProps<PaintedBackdropProps>();
const emit = defineEmits<PaintedBackdropEmits>();
defineSlots<PaintedBackdropSlots>();

/** Метку не ставят вплотную к краю: подпись должна помещаться в область. */
const anchorInset = 12;

const root = useTemplateRef<HTMLElement>('root');
const area = shallowRef<PixelSize>({ width: 0, height: 0 });
const isLoaded = shallowRef(false);
const isFailed = shallowRef(false);
let observer: ResizeObserver | undefined;

const entry = computed(() => findBackdrop(SPACE_BACKDROPS, props.backdrop));

/** Лёгкий набор — только на `low`, как у текстур сцены. */
const src = computed(() => {
  const asset = findAsset(SPACE_ASSETS, props.backdrop, [AssetKind.PAINTING]);
  const tier = props.quality === QualityPreset.LOW ? AssetTier.LIGHT : AssetTier.FULL;
  return asset ? getAssetUrl(asset, tier, import.meta.env.BASE_URL) : '';
});

const isShown = computed(() => Boolean(entry.value && src.value) && !isFailed.value);

/** Подача фокуса — только в портретной области: на десктопе кадр как в макете. */
const framing = computed(() =>
  area.value.height > area.value.width ? props.portraitFraming : undefined,
);

const view = computed(() =>
  entry.value ? getBackdropView(entry.value, area.value, props.focus, framing.value) : undefined,
);

const imageStyle = computed(() => {
  if (!entry.value || !view.value) {
    return {};
  }
  const { scale, offsetX, offsetY } = view.value;
  return {
    width: `${entry.value.size.width * scale}px`,
    height: `${entry.value.size.height * scale}px`,
    transform: `translate(${offsetX}px, ${offsetY}px)`,
  };
});

const placedAnchors = computed(() => {
  const backdrop = entry.value;
  const current = view.value;
  if (!backdrop || !current || current.scale === 0) {
    return [];
  }
  return (props.anchors ?? [])
    .map((anchor) => ({ anchor, position: toScreenPoint(backdrop, current, anchor.point) }))
    .filter((item) => checkPointInArea(item.position, area.value, anchorInset))
    .map(({ anchor, position }) => ({
      anchor,
      style: { left: `${position.x}px`, top: `${position.y}px` },
    }));
});

const hasAnchors = computed(() => !props.blurred && placedAnchors.value.length > 0);

const hasOverlay = computed(() => !props.blurred && isShown.value);

const anchorsRole = computed(() => (props.anchorsLabel ? 'list' : undefined));

const anchorRole = computed(() => (props.anchorsLabel ? 'listitem' : undefined));

const classes = computed(() => ({
  'painted-backdrop': true,
  'painted-backdrop--loaded': isLoaded.value,
  'painted-backdrop--blurred': Boolean(props.blurred),
}));

/** Точка кадра в пикселях области; до замера или без фона — `undefined`. */
function project(point: FramePoint): ScreenPoint | undefined {
  const backdrop = entry.value;
  const current = view.value;
  return backdrop && current && current.scale > 0
    ? toScreenPoint(backdrop, current, point)
    : undefined;
}

function measure(): void {
  const element = root.value;
  if (element) {
    const rect = element.getBoundingClientRect();
    area.value = { width: rect.width, height: rect.height };
  }
}

function fail(): void {
  isFailed.value = true;
  emit('failed');
}

function handleLoad(): void {
  isLoaded.value = true;
}

function handleError(): void {
  fail();
}

watch(
  () => props.backdrop,
  () => {
    isLoaded.value = false;
    isFailed.value = false;
    if (!isShown.value) {
      fail();
    }
  },
);

onMounted(() => {
  measure();
  if (!isShown.value) {
    fail();
  }
  if (typeof ResizeObserver !== 'undefined' && root.value) {
    observer = new ResizeObserver(measure);
    observer.observe(root.value);
  }
});

onBeforeUnmount(() => {
  observer?.disconnect();
});
</script>

<style scoped src="./PaintedBackdrop.css" />
