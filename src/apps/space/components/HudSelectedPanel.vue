<template>
  <section class="hud-selected-panel" data-scene-hud aria-live="polite">
    <p class="hud-selected-panel__eyebrow">{{ eyebrow }}</p>
    <div class="hud-selected-panel__title-row">
      <h2 class="hud-selected-panel__title">{{ title }}</h2>
      <span v-if="status" class="hud-selected-panel__status">{{ status }}</span>
    </div>
    <p class="hud-selected-panel__lead">{{ lead }}</p>
    <div class="hud-selected-panel__actions">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
import type { HudSelectedPanelProps, HudSelectedPanelSlots } from './HudSelectedPanel.types.ts';

/**
 * Панель выбранного объекта сцены (HUD · компоненты, 7:3): надзаголовок, название со статусом,
 * лид и действия слотом. Смена выбора объявляется читалкам экрана.
 */
defineProps<HudSelectedPanelProps>();
defineSlots<HudSelectedPanelSlots>();
</script>

<style scoped src="./HudSelectedPanel.css" />
