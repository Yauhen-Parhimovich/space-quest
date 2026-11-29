<template>
  <div class="not-found-screen">
    <screen-header v-bind="header" />
    <screen-actions :professional-label="labels.toProfessional" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { ScreenActions, ScreenHeader } from '../components';
import { useUniverseContext } from '../composables';

/** Fallback: безопасное возвращение к карте и в Professional. */
const { texts } = useUniverseContext();

const header = computed(() => ({
  eyebrow: texts.notFound.eyebrow,
  title: texts.notFound.title,
  lead: texts.notFound.lead,
}));

const labels = computed(() => ({ toProfessional: texts.notFound.toProfessional }));
</script>

<style scoped src="./NotFoundScreen.css" />
