<template>
  <button :class="classes" type="button" :aria-pressed="selected" @click="handleClick">
    <span v-if="tag" class="hud-scene-label__tag">{{ tag }}</span>
    <span class="hud-scene-label__title">{{ title }}</span>
    <span class="hud-scene-label__subtitle">{{ subtitle }}</span>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { HudSceneLabelEmits, HudSceneLabelProps } from './HudSceneLabel.types.ts';

/** Метка объекта на сцене (HUD · компоненты, 7:3): default / selected / signal. */
const props = defineProps<HudSceneLabelProps>();
const emit = defineEmits<HudSceneLabelEmits>();

const classes = computed(() => ({
  'hud-scene-label': true,
  'hud-scene-label--selected': Boolean(props.selected),
  'hud-scene-label--next': props.tag !== undefined,
  'hud-scene-label--signal': Boolean(props.signal),
}));

function handleClick(): void {
  emit('select');
}
</script>

<style scoped src="./HudSceneLabel.css" />
