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

/** Core competencies as a tag cloud; depth levels and evidence live on the expertise page. */
const { competencies } = defineProps<HomeExpertiseTeaserProps>();
</script>

<style scoped src="./HomeExpertiseTeaser.css" />
