<template>
  <div ref="root" class="scene-backdrop">
    <div class="scene-backdrop__layer" :style="layerStyle">
      <painted-backdrop
        v-if="painted"
        ref="paintedElement"
        v-bind="painted"
        :loading-label="labels.loading"
        @failed="handlePaintedFailed"
      >
        <template #anchor="{ anchor }">
          <slot name="anchor" :anchor="anchor" />
        </template>
        <template #overlay="{ project }">
          <slot name="overlay" :project="project" />
        </template>
      </painted-backdrop>
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue';

import { useSpaceContext } from '../composables';
import { SceneNotice, useSceneNoticeStore } from '../scene';
import PaintedBackdrop from './PaintedBackdrop.vue';
import type {
  SceneBackdropEmits,
  SceneBackdropProps,
  SceneBackdropSlots,
} from './SceneBackdrop.types.ts';

/**
 * Сцена экрана — фон всего приложения. Слой со сценой закреплён на весь экран за интерфейсом,
 * а в потоке страницы остаётся прозрачное «окно»: через него сцена видна и нажимается. Порядок
 * DOM не меняется, поэтому фокус и клавиатура идут как прежде: заголовок → сцена → карточки.
 * Сквозные нажатия через оболочку и экран настраивает `SpaceShell`. Объекты сцены начинаются от
 * верха окна (под заголовком экрана), выше — тот же космос слоя без объектов.
 *
 * Сцена-гибрид (9.R): `painted` кладёт нарисованный фон на весь слой под сцену слота, метки HUD
 * по карте точек приходят слотом `anchor`. Ошибка загрузки фона — `painted-failed` и уведомление
 * HUD с одной попыткой «Повторить» (9.D3); повторная ошибка — без уведомления.
 */
defineProps<SceneBackdropProps>();
const emit = defineEmits<SceneBackdropEmits>();
defineSlots<SceneBackdropSlots>();

const { texts } = useSpaceContext();
const notices = useSceneNoticeStore();

const root = useTemplateRef<HTMLElement>('root');
const paintedElement = useTemplateRef<InstanceType<typeof PaintedBackdrop>>('paintedElement');
const top = shallowRef(0);
/** Фон не загрузился и ждёт «Повторить»; после одной попытки уведомлений больше нет. */
const isFailed = shallowRef(false);
const hasRetried = shallowRef(false);

const labels = computed(() => ({ loading: texts.sceneState.loading }));

const layerStyle = computed(() => ({ '--scene-top': `${top.value}px` }));

/** Положение окна от начала страницы: заголовок экрана меняет высоту при смене ширины. */
function updateTop(): void {
  const element = root.value;
  if (element) {
    top.value = Math.round(element.getBoundingClientRect().top + window.scrollY);
  }
}

function handlePaintedFailed(): void {
  isFailed.value = true;
  emit('painted-failed');
  if (!hasRetried.value) {
    notices.show(SceneNotice.BACKDROP_FAILED);
  }
}

/** Watch видит только запросы после открытия экрана — прошлые к этому фону не относятся. */
function handleRetryRequest(): void {
  if (isFailed.value && !hasRetried.value) {
    hasRetried.value = true;
    isFailed.value = false;
    paintedElement.value?.retry();
  }
}

watch(() => notices.retryRequest, handleRetryRequest);

onMounted(() => {
  updateTop();
  window.addEventListener('resize', updateTop);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateTop);
  if (isFailed.value) {
    notices.dismissBackdrop();
  }
});
</script>

<style scoped src="./SceneBackdrop.css" />
