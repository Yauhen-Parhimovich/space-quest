<template>
  <button :class="classes" type="button" :aria-pressed="selected" @click="handleClick">
    <span class="hud-row-chip__dot" aria-hidden="true" />
    {{ label }}
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { HudRowChipEmits, HudRowChipProps } from './HudRowChip.types.ts';

/** Чип ряда объектов внизу экрана (HUD · компоненты, 7:3): selected / visited / unvisited. */
const props = defineProps<HudRowChipProps>();
const emit = defineEmits<HudRowChipEmits>();

const classes = computed(() => ({
  'hud-row-chip': true,
  'hud-row-chip--selected': Boolean(props.selected),
  'hud-row-chip--visited': Boolean(props.visited),
}));

function handleClick(): void {
  emit('select');
}
</script>

<style scoped src="./HudRowChip.css" />
