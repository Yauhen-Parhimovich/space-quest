<template>
  <ul class="expertise-index" role="list">
    <li v-for="item in areas" :key="item.area.id" class="expertise-index__area">
      <h3 class="expertise-index__title dq-heading-sm">{{ item.area.label }}</h3>
      <expertise-skill-list :skills="item.skills" with-cases />
    </li>
  </ul>
</template>

<script setup lang="ts">
import { ExpertiseSkillList } from '../ExpertiseSkillList';
import type { ExpertiseIndexProps } from './ExpertiseIndex.types.ts';

/** The whole map as a plain list — the non-interactive alternative to the radial map. */
const { areas } = defineProps<ExpertiseIndexProps>();
</script>

<style scoped src="./ExpertiseIndex.css" />
