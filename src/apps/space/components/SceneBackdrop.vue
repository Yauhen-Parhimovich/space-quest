<template>
  <div ref="root" class="scene-backdrop">
    <div class="scene-backdrop__layer" :style="layerStyle">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue';

import type { SceneBackdropSlots } from './SceneBackdrop.types.ts';

/**
 * Сцена экрана — фон всего приложения. Слой со сценой закреплён на весь экран за интерфейсом,
 * а в потоке страницы остаётся прозрачное «окно»: через него сцена видна и нажимается. Порядок
 * DOM не меняется, поэтому фокус и клавиатура идут как прежде: заголовок → сцена → карточки.
 * Сквозные нажатия через оболочку и экран настраивает `SpaceShell`. Объекты сцены начинаются от
 * верха окна (под заголовком экрана), выше — тот же космос слоя без объектов.
 */
defineSlots<SceneBackdropSlots>();

const root = useTemplateRef<HTMLElement>('root');
const top = shallowRef(0);

const layerStyle = computed(() => ({ '--scene-top': `${top.value}px` }));

/** Положение окна от начала страницы: заголовок экрана меняет высоту при смене ширины. */
function updateTop(): void {
  const element = root.value;
  if (element) {
    top.value = Math.round(element.getBoundingClientRect().top + window.scrollY);
  }
}

onMounted(() => {
  updateTop();
  window.addEventListener('resize', updateTop);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateTop);
});
</script>

<style scoped src="./SceneBackdrop.css" />
