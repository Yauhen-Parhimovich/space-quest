<template>
  <span :class="classes"><slot /></span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { Tone } from '@shared/ui/model';

import type { AppTagProps, AppTagSlots } from './AppTag.types.ts';

/** Короткая метка для технологий и тем. Для статуса публикации используйте `AppStatusBadge`. */
const { tone = Tone.NEUTRAL } = defineProps<AppTagProps>();

defineSlots<AppTagSlots>();

const classes = computed(() => ['app-tag', `app-tag--${tone}`]);
</script>

<style scoped src="./AppTag.css" />
