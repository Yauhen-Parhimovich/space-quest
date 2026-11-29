<template>
  <div v-if="header" class="mission-screen">
    <screen-header v-bind="header" />
    <screen-actions :professional-label="labels.toProfessional" />
  </div>
  <not-found-screen v-else />
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { ScreenActions, ScreenHeader } from '../components';
import { useUniverseContext } from '../composables';
import { findCaseStudy } from '../model';
import NotFoundScreen from './NotFoundScreen.vue';
import type { MissionScreenProps } from './MissionScreen.types.ts';

/** Миссия по ID кейса. Три слоя кейса в игровом оформлении — шаг 5.6. */
const { id } = defineProps<MissionScreenProps>();

const { content, texts } = useUniverseContext();

const header = computed(() => {
  const item = findCaseStudy(content, id);
  return (
    item && {
      eyebrow: `${texts.mission.eyebrow} / ${item.label}`,
      title: item.title,
      lead: item.summary,
    }
  );
});

const labels = computed(() => ({ toProfessional: texts.mission.toProfessional }));
</script>

<style scoped src="./MissionScreen.css" />
