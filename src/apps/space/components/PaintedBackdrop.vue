<template>
  <div ref="root" :class="classes" :style="rootStyle">
    <img
      v-if="isShown"
      :key="attempt"
      class="painted-backdrop__image"
      :src="src"
      :style="imageStyle"
      alt=""
      aria-hidden="true"
      decoding="async"
      @load="handleLoad"
      @error="handleError"
    />
    <live-backdrop v-if="live" :key="live.key" v-bind="live.props" @failed="handleLiveFailed" />
    <svg
      v-if="hasSilhouette"
      class="painted-backdrop__silhouette"
      viewBox="0 0 400 240"
      aria-hidden="true"
    >
      <ellipse cx="200" cy="120" rx="170" ry="54" />
      <ellipse cx="200" cy="120" rx="118" ry="36" />
      <path d="M 30 120 L 370 120 M 200 66 L 200 174 M 80 82 L 320 158 M 80 158 L 320 82" />
      <rect x="176" y="70" width="48" height="100" rx="10" />
      <path d="M 200 70 L 200 18 M 186 30 L 214 30" />
    </svg>
    <div v-if="hasOverlay" :class="overlayClasses">
      <slot name="overlay" :project="project" />
    </div>
    <div
      v-if="hasAnchors"
      ref="anchorsElement"
      class="painted-backdrop__anchors"
      :role="anchorsRole"
      :aria-label="anchorsLabel"
      @keydown="handleAnchorsKeydown"
    >
      <div
        v-for="item in placedAnchors"
        :key="item.anchor.id"
        class="painted-backdrop__anchor"
        :data-anchor-id="item.anchor.id"
        :role="anchorRole"
        :style="getAnchorStyle(item)"
      >
        <slot name="anchor" :anchor="item.anchor" />
      </div>
    </div>
    <div class="painted-backdrop__status" role="status">
      <p v-if="isIndicatorShown" class="painted-backdrop__loading">
        <span class="painted-backdrop__spinner" aria-hidden="true" />{{ loadingLabel }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  onBeforeUnmount,
  onMounted,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue';

import { LiveMode } from '@modules/live-backdrop';
import { QualityPreset } from '@modules/renderer';
import {
  AssetTier,
  findAsset,
  findBackdrop,
  getAssetUrl,
  getBackdropView,
  getLiveMaskUrl,
  SPACE_ASSETS,
  SPACE_BACKDROPS,
  toScreenPoint,
} from '@modules/space-assets';
import type { FramePoint, PixelSize, ScreenPoint } from '@modules/space-assets';

import {
  buildImageStyle,
  buildLabelStyle,
  getBackdropLiveMode,
  placeAnchors,
  useAnchorRoving,
  useBackdropLoading,
  useLabelPlacement,
} from '../backdrop';
import type { PixelStyle, PlacedAnchor } from '../backdrop';
import type {
  BackdropAnchor,
  PaintedBackdropEmits,
  PaintedBackdropProps,
  PaintedBackdropSlots,
} from './PaintedBackdrop.types.ts';

/**
 * Нарисованный фон экрана (сцена-гибрид этапа 9.R): картинка из реестра в кадре макета, покрывает
 * область без полос, на узком экране держит фокус ближе к центру. Метки HUD встают по карте точек
 * и пересчитываются при смене размера; метка вне кадра не показывается. Состояния по 9.D3: пока
 * картинка грузится — градиент в тон фона, метки приглушены, через 300 мс — плашка `loadingLabel`
 * (`role=status`); ошибка — тот же градиент с процедурным силуэтом станции и событие `failed`,
 * `retry()` пробует загрузить ещё раз (`useBackdropLoading`).
 * `anchorsLabel` делает метки именованным списком; слот `overlay` — живой слой поверх кадра
 * (голо-ядро, голограмма миссии), точки кадра он переводит в пиксели через `project`; с
 * `lightOverlay` слой ложится на кадр экраном.
 * Метки — одна остановка Tab (roving tabindex, 9.D3, `useAnchorRoving`).
 * Подписи меток держатся вне блоков HUD (`useLabelPlacement`): сдвигаются или скрываются.
 * Живой фон (9.R16, `live`): у фона с живой сценой поверх картинки — WebGL-холст отдельным
 * чанком: свечения, огни, мерцание; сцена и метки стоят на месте. Под расфокусом и у фона без
 * маски — Lite, холст размыт вместе с картинкой. Ошибка холста — молча остаётся картинка.
 */
const props = defineProps<PaintedBackdropProps>();
const emit = defineEmits<PaintedBackdropEmits>();
defineSlots<PaintedBackdropSlots>();

const LiveBackdrop = defineAsyncComponent(() => import('./LiveBackdrop.vue'));

const root = useTemplateRef<HTMLElement>('root');
const anchorsElement = useTemplateRef<HTMLElement>('anchorsElement');
const { isLoaded, isFailed, isSlow, attempt, load, retry, handleLoad, handleError } =
  useBackdropLoading(handleFailed);
const { handleKeydown: handleAnchorsKeydown } = useAnchorRoving(
  anchorsElement,
  '.painted-backdrop__anchor',
);

const labelPlacements = useLabelPlacement(root, '.painted-backdrop__anchor');

const area = shallowRef<PixelSize>({ width: 0, height: 0 });
/** Живой фон не поднялся (нет WebGL, ошибка шейдера, потеря контекста): дальше — статика. */
const isLiveFailed = shallowRef(false);
let observer: ResizeObserver | undefined;

const entry = computed(() => findBackdrop(SPACE_BACKDROPS, props.backdrop));

const asset = computed(() => findAsset(SPACE_ASSETS, props.backdrop));

/**
 * Портретный экран: кадр 16:9 обрезается по высоте и растягивается в 4–5 раз, лёгкий набор 960 px
 * на телефоне и планшете выглядел мыльным, с пятнами сжатия. Читается один раз при создании,
 * до первой загрузки, — иначе картинка скачалась бы дважды.
 */
const isPortraitScreen =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(orientation: portrait)').matches;

/** Лёгкий набор — только на `low` в альбомном окне, как у текстур сцены. */
const src = computed(() => {
  const isLight = props.quality === QualityPreset.LOW && !isPortraitScreen;
  const tier = isLight ? AssetTier.LIGHT : AssetTier.FULL;
  return asset.value ? getAssetUrl(asset.value, tier, import.meta.env.BASE_URL) : '';
});

const liveMode = computed(() =>
  getBackdropLiveMode({
    requested: props.live,
    hasMask: Boolean(asset.value?.liveMask),
    isLiveScene: Boolean(entry.value?.live),
    blurred: Boolean(props.blurred),
  }),
);

const isShown = computed(() => Boolean(entry.value && src.value) && !isFailed.value);

const isPortrait = computed(() => area.value.height > area.value.width);

/** Подача фокуса — только в портретной области: на десктопе кадр как в макете. */
const framing = computed(() => (isPortrait.value ? props.portraitFraming : undefined));

/** В альбомной области фон может держать свою точку, а не выбранную метку. */
const focusPoint = computed(() =>
  isPortrait.value ? props.focus : (props.landscapeFocus ?? props.focus),
);

const view = computed(() =>
  entry.value
    ? getBackdropView(entry.value, area.value, focusPoint.value, framing.value)
    : undefined,
);

const live = computed(buildLive);

const imageStyle = computed(() => buildImageStyle(entry.value, view.value));

const placedAnchors = computed(() =>
  placeAnchors(entry.value, view.value, area.value, props.anchors ?? []),
);

const hasAnchors = computed(() => !props.blurred && placedAnchors.value.length > 0);

const hasOverlay = computed(() => !props.blurred && isShown.value);

const overlayClasses = computed(() => ({
  'painted-backdrop__overlay': true,
  'painted-backdrop__overlay--light': Boolean(props.lightOverlay),
}));

const anchorsRole = computed(() => (props.anchorsLabel ? 'list' : undefined));

const anchorRole = computed(() => (props.anchorsLabel ? 'listitem' : undefined));

const isLoading = computed(() => !isLoaded.value && !isFailed.value);
const isIndicatorShown = computed(
  () => isSlow.value && isLoading.value && !props.blurred && Boolean(props.loadingLabel),
);
/** Силуэт — только там, где фон сам и есть сцена; под расфокусом HUD-экранов хватит градиента. */
const hasSilhouette = computed(() => isFailed.value && !props.blurred);

const rootStyle = computed(() => (entry.value ? { '--backdrop-tone': entry.value.tone } : {}));

const classes = computed(() => ({
  'painted-backdrop': true,
  'painted-backdrop--loading': isLoading.value,
  'painted-backdrop--loaded': isLoaded.value,
  'painted-backdrop--blurred': Boolean(props.blurred),
  'painted-backdrop--bright': Boolean(entry.value?.bright),
}));

/** Холст живого фона: ключ (новая сцена, режим или попытка — новый холст) и его props. */
function buildLive() {
  const backdrop = entry.value;
  const current = view.value;
  const mode = liveMode.value;
  if (!backdrop || !current || !asset.value || mode === LiveMode.OFF || isLiveFailed.value) {
    return;
  }
  const mask =
    mode === LiveMode.FULL ? getLiveMaskUrl(asset.value, import.meta.env.BASE_URL) : undefined;
  return {
    key: `${backdrop.id}:${mode}:${attempt.value}`,
    props: {
      backdrop: backdrop.id,
      effects: backdrop.effects ?? [],
      mode,
      src: src.value,
      size: backdrop.size,
      view: current,
      area: area.value,
      ...(mask ? { mask } : {}),
    },
  };
}

/** Место метки и поправка её подписи. */
function getAnchorStyle(item: PlacedAnchor<BackdropAnchor>): PixelStyle {
  return { ...item.style, ...buildLabelStyle(labelPlacements.value.get(item.anchor.id)) };
}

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

function handleFailed(): void {
  emit('failed');
}

function handleLiveFailed(): void {
  isLiveFailed.value = true;
}

watch(
  () => props.backdrop,
  () => {
    isLiveFailed.value = false;
    load(isShown.value);
  },
);

onMounted(() => {
  measure();
  load(isShown.value);
  if (typeof ResizeObserver !== 'undefined' && root.value) {
    observer = new ResizeObserver(measure);
    observer.observe(root.value);
  }
});

onBeforeUnmount(() => {
  observer?.disconnect();
});

defineExpose({ retry });
</script>

<style scoped src="./PaintedBackdrop.css" />
