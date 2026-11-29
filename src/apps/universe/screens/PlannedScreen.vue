<template>
  <div class="planned-screen">
    <screen-header v-bind="header" />
    <p class="planned-screen__status dq-body-sm">{{ labels.status }}</p>
    <screen-actions :professional-label="labels.professional" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { ScreenActions, ScreenHeader } from '../components';
import { useUniverseContext } from '../composables';
import type { PlannedScreenProps } from './PlannedScreen.types.ts';

/** Экран, маршрут которого уже есть, а содержимое появится в следующих шагах. */
const { screen } = defineProps<PlannedScreenProps>();

const { texts } = useUniverseContext();

const header = computed(() => texts.planned[screen]);

const labels = computed(() => ({
  status: texts.plannedStatus,
  professional: texts.professional,
}));
</script>

<style scoped src="./PlannedScreen.css" />
