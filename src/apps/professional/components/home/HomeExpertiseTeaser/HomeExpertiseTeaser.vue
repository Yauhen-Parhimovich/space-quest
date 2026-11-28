<template>
  <ul class="home-expertise" role="list">
    <li v-for="competency in competencies" :key="competency.id">
      <app-tag :tone="Tone.ACCENT">{{ competency.label }}</app-tag>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { AppTag, Tone } from '@shared/ui';
import type { Competency } from '@modules/content';

/** Core competencies as a tag cloud; depth levels and evidence live on the expertise page. */
const { competencies } = defineProps<{ competencies: Competency[] }>();
</script>

<style scoped>
.home-expertise {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dq-space-3);
  padding: 0;
  margin: 0;
  list-style: none;
}
</style>
