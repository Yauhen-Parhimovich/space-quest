<template>
  <span :class="classes">
    <span class="app-status-badge__dot" aria-hidden="true" />
    <slot />
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { Tone } from '@shared/ui/model';

/**
 * Status of a material (`DEMO`, `SYNTHETIC`, `PLANNED`, …). The text carries the meaning;
 * the dot color only repeats it, so the badge never relies on color alone.
 */
const { tone = Tone.NEUTRAL } = defineProps<{ tone?: Tone }>();

defineSlots<{ default(): unknown }>();

const classes = computed(() => ['app-status-badge', `app-status-badge--${tone}`]);
</script>

<style scoped src="./AppStatusBadge.css"></style>
