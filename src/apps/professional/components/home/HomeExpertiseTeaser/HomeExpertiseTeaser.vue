<template>
  <ul class="home-expertise" role="list">
    <li v-for="competency in competencies" :key="competency.id">
      <app-tag :tone="Tone.ACCENT">{{ competency.label }}</app-tag>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { AppTag, Tone } from '@shared/ui';

import type { HomeExpertiseTeaserProps } from './HomeExpertiseTeaser.types.ts';

/** Ключевые компетенции облаком тегов; уровни глубины и подтверждения — на странице экспертизы. */
const { competencies } = defineProps<HomeExpertiseTeaserProps>();
</script>

<style scoped src="./HomeExpertiseTeaser.css" />
