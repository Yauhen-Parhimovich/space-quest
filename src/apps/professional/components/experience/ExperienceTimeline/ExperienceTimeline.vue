<template>
  <ol class="experience-timeline" role="list">
    <li v-for="entry in entries" :key="entry.experience.id" class="experience-timeline__item">
      <experience-card :entry="entry" />
    </li>
  </ol>
</template>

<script setup lang="ts">
import { ExperienceCard } from '../ExperienceCard';
import type { ExperienceTimelineProps } from './ExperienceTimeline.types.ts';

/** Career roles, newest first, on a vertical line. */
const { entries } = defineProps<ExperienceTimelineProps>();
</script>

<style scoped src="./ExperienceTimeline.css" />
