<template>
  <div ref="body" :class="bodyClasses" :tabindex="bodyTabindex">
    <div ref="text" class="hud-scroll-text__inner">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue';

import type { HudScrollTextSlots } from './HudScrollText.types.ts';

/**
 * Текст панели сцены: когда ему не хватает высоты, прокручивается сам, а не вся панель, —
 * становится остановкой Tab, и его нижний край тает. Кнопки панели стоят рядом и видны всегда.
 */
defineSlots<HudScrollTextSlots>();

const body = useTemplateRef('body');
const text = useTemplateRef('text');
const isScrollable = shallowRef(false);
let observer: ResizeObserver | undefined;

const bodyClasses = computed(() => [
  'hud-scroll-text',
  { 'hud-scroll-text--scrollable': isScrollable.value },
]);
const bodyTabindex = computed(() => (isScrollable.value ? 0 : undefined));

/** Меряется сам текст: его высота не зависит от отступа, который добавляет прокрутка. */
function measure(): void {
  if (body.value && text.value) {
    isScrollable.value = text.value.offsetHeight > body.value.clientHeight + 1;
  }
}

onMounted(() => {
  if (typeof ResizeObserver === 'undefined' || !body.value || !text.value) {
    return;
  }
  observer = new ResizeObserver(measure);
  observer.observe(body.value);
  observer.observe(text.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<style scoped src="./HudScrollText.css" />
