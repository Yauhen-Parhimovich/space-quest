<template>
  <section class="hud-selected-panel" data-scene-hud aria-live="polite">
    <div ref="body" :class="bodyClasses" :tabindex="bodyTabindex">
      <div ref="text" class="hud-selected-panel__text">
        <p class="hud-selected-panel__eyebrow">{{ eyebrow }}</p>
        <div class="hud-selected-panel__title-row">
          <h2 class="hud-selected-panel__title">{{ title }}</h2>
          <span v-if="status" class="hud-selected-panel__status">{{ status }}</span>
        </div>
        <p class="hud-selected-panel__lead">{{ lead }}</p>
        <slot name="details" />
      </div>
    </div>
    <div class="hud-selected-panel__actions">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue';

import type { HudSelectedPanelProps, HudSelectedPanelSlots } from './HudSelectedPanel.types.ts';

/**
 * Панель выбранного объекта сцены (HUD · компоненты, 7:3): надзаголовок, название со статусом,
 * лид и действия слотом. Смена выбора объявляется читалкам экрана. В низком окне прокручивается
 * только текст: он становится остановкой Tab, а его нижний край тает.
 */
defineProps<HudSelectedPanelProps>();
defineSlots<HudSelectedPanelSlots>();

const body = useTemplateRef('body');
const text = useTemplateRef('text');
const isScrollable = shallowRef(false);
let observer: ResizeObserver | undefined;

const bodyClasses = computed(() => [
  'hud-selected-panel__body',
  { 'hud-selected-panel__body--scrollable': isScrollable.value },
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

<style scoped src="./HudSelectedPanel.css" />
