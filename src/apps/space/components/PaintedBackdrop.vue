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
    <live-backdrop
      v-if="live"
      :key="live.key"
      v-bind="live.props"
      @ready="handleLiveReady"
      @shift="handleLiveShift"
      @failed="handleLiveFailed"
    />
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
    <div v-if="hasOverlay" class="painted-backdrop__overlay">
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
        :role="anchorRole"
        :style="item.style"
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
  onUpdated,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue';

import { FRAME_MARGIN, LiveMode, NEAR_DEPTH, REST_DEPTH } from '@modules/live-backdrop';
import { QualityPreset } from '@modules/renderer';
import {
  AssetTier,
  checkPointInArea,
  findAsset,
  findBackdrop,
  getAssetUrl,
  getBackdropView,
  getLayerUrls,
  SPACE_ASSETS,
  SPACE_BACKDROPS,
  toScreenPoint,
  zoomView,
} from '@modules/space-assets';
import type { LiveVector, PlaneLookup } from '@modules/live-backdrop';
import type {
  BackdropView,
  FramePoint,
  PixelSize,
  ScreenPoint,
  SpaceBackdrop,
} from '@modules/space-assets';

import { getRovingIndex } from '../scene';
import type {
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
 * `retry()` пробует загрузить ещё раз.
 * `anchorsLabel` делает метки именованным списком; слот `overlay` — живой слой поверх кадра
 * (дуга перелёта), точки кадра он переводит в пиксели через `project`.
 * Метки — одна остановка Tab (roving tabindex, 9.D3): в обходе выбранная метка, иначе последняя
 * с фокусом или первая; между метками — стрелки, Home/End, в порядке DOM.
 * Живой фон (9.R16, `live`): у фона с живой сценой поверх картинки — WebGL-холст отдельным
 * чанком. В «Полном» кадр увеличен на запас `FRAME_MARGIN`, метки едут со своим планом (план точки
 * — по маске слоёв), слой `overlay` — с ближним планом. Под расфокусом и у фона без слоёв — только
 * детали (Lite), холст размыт вместе с картинкой. Ошибка холста — молча остаётся картинка.
 */
const props = defineProps<PaintedBackdropProps>();
const emit = defineEmits<PaintedBackdropEmits>();
defineSlots<PaintedBackdropSlots>();

const LiveBackdrop = defineAsyncComponent(() => import('./LiveBackdrop.vue'));

/** Метку не ставят вплотную к краю: подпись должна помещаться в область. */
const anchorInset = 12;
/** Плашка загрузки появляется не сразу, чтобы не мигать на быстрой сети. */
const indicatorDelayMs = 300;

const root = useTemplateRef<HTMLElement>('root');
const anchorsElement = useTemplateRef<HTMLElement>('anchorsElement');
const area = shallowRef<PixelSize>({ width: 0, height: 0 });
const isLoaded = shallowRef(false);
const isFailed = shallowRef(false);
/** Плашку загрузки пора показать: картинка грузится дольше `indicatorDelayMs`. */
const isSlow = shallowRef(false);
/** Номер попытки загрузки: новая попытка — новый `<img>`. */
const attempt = shallowRef(0);
/** Живой фон не поднялся (нет WebGL, ошибка шейдера, потеря контекста): дальше — статика. */
const isLiveFailed = shallowRef(false);
/** План точки кадра по маске слоёв — после загрузки живого фона в «Полном». */
const planes = shallowRef<PlaneLookup>();
let observer: ResizeObserver | undefined;
let slowTimer: ReturnType<typeof setTimeout> | undefined;

const entry = computed(() => findBackdrop(SPACE_BACKDROPS, props.backdrop));

const asset = computed(() => findAsset(SPACE_ASSETS, props.backdrop));

/** Лёгкий набор — только на `low`, как у текстур сцены. */
const src = computed(() => {
  const tier = props.quality === QualityPreset.LOW ? AssetTier.LIGHT : AssetTier.FULL;
  return asset.value ? getAssetUrl(asset.value, tier, import.meta.env.BASE_URL) : '';
});

const liveMode = computed(getLiveMode);

const isShown = computed(() => Boolean(entry.value && src.value) && !isFailed.value);

const isPortrait = computed(() => area.value.height > area.value.width);

/** Подача фокуса — только в портретной области: на десктопе кадр как в макете. */
const framing = computed(() => (isPortrait.value ? props.portraitFraming : undefined));

/** В альбомной области фон может держать свою точку, а не выбранную метку. */
const focusPoint = computed(() =>
  isPortrait.value ? props.focus : (props.landscapeFocus ?? props.focus),
);

/** В «Полном» кадр с запасом — и при ошибке холста: картинка не прыгает. */
const view = computed(() => (entry.value ? getView(entry.value) : undefined));

const live = computed(buildLive);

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
      style: {
        left: `${position.x}px`,
        top: `${position.y}px`,
        ...(planes.value ? { '--live-plane': planes.value(anchor.point.u, anchor.point.v) } : {}),
      },
    }));
});

const hasAnchors = computed(() => !props.blurred && placedAnchors.value.length > 0);

const hasOverlay = computed(() => !props.blurred && isShown.value);

const anchorsRole = computed(() => (props.anchorsLabel ? 'list' : undefined));

const anchorRole = computed(() => (props.anchorsLabel ? 'listitem' : undefined));

const isLoading = computed(() => !isLoaded.value && !isFailed.value);
const isIndicatorShown = computed(
  () => isSlow.value && isLoading.value && !props.blurred && Boolean(props.loadingLabel),
);
/** Силуэт — только там, где фон сам и есть сцена; под расфокусом HUD-экранов хватит градиента. */
const hasSilhouette = computed(() => isFailed.value && !props.blurred);

/** Слой `overlay` (дуга перелёта, огни, голо-ядро) едет с ближним планом. */
const rootStyle = computed(() =>
  entry.value
    ? { '--backdrop-tone': entry.value.tone, '--live-overlay-plane': NEAR_DEPTH - REST_DEPTH }
    : {},
);

const classes = computed(() => ({
  'painted-backdrop': true,
  'painted-backdrop--loading': isLoading.value,
  'painted-backdrop--loaded': isLoaded.value,
  'painted-backdrop--blurred': Boolean(props.blurred),
  'painted-backdrop--bright': Boolean(entry.value?.bright),
}));

function getView(backdrop: SpaceBackdrop): BackdropView {
  const base = getBackdropView(backdrop, area.value, focusPoint.value, framing.value);
  return liveMode.value === LiveMode.FULL ? zoomView(base, area.value, FRAME_MARGIN) : base;
}

/**
 * Режим живого фона: только у фона с живой сценой (слои или `live`). Без слоёв и под расфокусом —
 * не выше Lite: параллакса нет или он не виден, кадр без запаса и холст дешевле.
 */
function getLiveMode(): LiveMode {
  const requested = props.live ?? LiveMode.OFF;
  const hasLayers = Boolean(asset.value?.layers);
  if (!hasLayers && !entry.value?.live) {
    return LiveMode.OFF;
  }
  return requested === LiveMode.FULL && (props.blurred || !hasLayers) ? LiveMode.LITE : requested;
}

/** Холст живого фона: ключ (новая сцена, режим или попытка — новый холст) и его props. */
function buildLive() {
  const backdrop = entry.value;
  const current = view.value;
  const mode = liveMode.value;
  if (!backdrop || !current || !asset.value || mode === LiveMode.OFF || isLiveFailed.value) {
    return;
  }
  const layers =
    mode === LiveMode.FULL ? getLayerUrls(asset.value, import.meta.env.BASE_URL) : undefined;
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
      ...(layers ? { layers } : {}),
    },
  };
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

/** Первый фокусируемый элемент каждой метки — в порядке DOM. */
function getAnchorTargets(): HTMLElement[] {
  const anchors = anchorsElement.value?.querySelectorAll('.painted-backdrop__anchor') ?? [];
  return [...anchors].flatMap((anchor) => {
    const target = anchor.querySelector<HTMLElement>('button, a[href]');
    return target ? [target] : [];
  });
}

/** Метка в обходе Tab: выбранная, иначе та, что держит фокус сейчас или держала последней. */
function updateRoving(): void {
  const targets = getAnchorTargets();
  const selected = targets.findIndex((target) => target.getAttribute('aria-pressed') === 'true');
  const current = targets.findIndex((target) => target.tabIndex === 0);
  const stop = selected >= 0 ? selected : Math.max(current, 0);
  setTabStop(targets, targets[stop]);
}

/** В обходе Tab остаётся только `stop`, остальные метки — по стрелкам. */
function setTabStop(targets: HTMLElement[], stop: HTMLElement | undefined): void {
  for (const target of targets) {
    target.tabIndex = target === stop ? 0 : -1;
  }
}

function handleAnchorsKeydown(event: KeyboardEvent): void {
  const targets = getAnchorTargets();
  const current = targets.findIndex((target) => target === document.activeElement);
  const next = current < 0 ? undefined : getRovingIndex(event.key, current, targets.length);
  const target = next === undefined ? undefined : targets[next];
  if (!target) {
    return;
  }
  event.preventDefault();
  setTabStop(targets, target);
  target.focus();
}

function stopSlowTimer(): void {
  if (slowTimer !== undefined) {
    clearTimeout(slowTimer);
    slowTimer = undefined;
  }
}

function startLoading(): void {
  stopSlowTimer();
  isLoaded.value = false;
  isFailed.value = false;
  isSlow.value = false;
  slowTimer = setTimeout(() => {
    isSlow.value = true;
  }, indicatorDelayMs);
}

function fail(): void {
  stopSlowTimer();
  isFailed.value = true;
  emit('failed');
}

/** Ещё одна попытка загрузить картинку (кнопка «Повторить» в уведомлении). */
function retry(): void {
  attempt.value += 1;
  startLoading();
}

function handleLoad(): void {
  stopSlowTimer();
  isLoaded.value = true;
}

function handleError(): void {
  fail();
}

function handleLiveReady(lookup: PlaneLookup | undefined): void {
  planes.value = lookup;
}

/** Сдвиг планов за кадр — прямо в стиль, мимо реактивности: 60 раз в секунду. */
function handleLiveShift(offset: LiveVector): void {
  root.value?.style.setProperty('--live-shift-x', `${offset.x}px`);
  root.value?.style.setProperty('--live-shift-y', `${offset.y}px`);
}

function handleLiveFailed(): void {
  isLiveFailed.value = true;
  planes.value = undefined;
  root.value?.style.removeProperty('--live-shift-x');
  root.value?.style.removeProperty('--live-shift-y');
}

watch(
  () => props.backdrop,
  () => {
    isLiveFailed.value = false;
    planes.value = undefined;
    startLoading();
    if (!isShown.value) {
      fail();
    }
  },
);

onMounted(() => {
  measure();
  updateRoving();
  startLoading();
  if (!isShown.value) {
    fail();
  }
  if (typeof ResizeObserver !== 'undefined' && root.value) {
    observer = new ResizeObserver(measure);
    observer.observe(root.value);
  }
});

onUpdated(updateRoving);

onBeforeUnmount(() => {
  stopSlowTimer();
  observer?.disconnect();
});

defineExpose({ retry });
</script>

<style scoped src="./PaintedBackdrop.css" />
