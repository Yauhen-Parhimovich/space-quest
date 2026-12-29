<template>
  <button :class="classes" type="button" :aria-pressed="selected" @click="handleClick">
    <span class="hud-row-chip__dot" aria-hidden="true" />
    {{ label }}
    <span v-if="tag" class="hud-row-chip__tag">{{ tag }}</span>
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
  'dq-touch-target': true,
  'hud-row-chip--selected': Boolean(props.selected),
  'hud-row-chip--next': props.tag !== undefined,
  'hud-row-chip--visited': Boolean(props.visited),
}));

function handleClick(): void {
  emit('select');
}
</script>

<style scoped src="./HudRowChip.css" />
