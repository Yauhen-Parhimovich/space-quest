<template>
  <ol class="home-principles" role="list">
    <li v-for="(principle, index) in principles" :key="principle" class="home-principles__item">
      <span class="home-principles__index dq-mono" aria-hidden="true">{{ toOrdinal(index) }}</span>
      <p>{{ principle }}</p>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { toOrdinal } from '~/model';

/** Engineering principles from the profile, as a numbered two-column list. */
const { principles } = defineProps<{ principles: string[] }>();
</script>

<style scoped>
.home-principles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr));
  gap: var(--dq-space-4) var(--dq-space-8);
  padding: 0;
  margin: 0;
  list-style: none;
}

.home-principles__item {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: var(--dq-space-4);
  padding-top: var(--dq-space-4);
  font-size: var(--dq-font-size-md);
  line-height: var(--dq-font-leading-relaxed);
  border-top: 1px solid var(--dq-color-line-base);
}

.home-principles__index {
  color: var(--dq-color-accent-base);
}
</style>
