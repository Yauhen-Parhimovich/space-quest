<template>
  <ol class="home-career" role="list">
    <li v-for="experience in experiences" :key="experience.id" class="home-career__item">
      <p class="home-career__period dq-mono">
        {{ toYear(experience.period.start) }} —
        {{ experience.period.end ? toYear(experience.period.end) : t('home.career.present') }}
      </p>
      <h3 class="dq-title">{{ experience.organization }}</h3>
      <p class="home-career__role">{{ experience.role }}</p>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { toYear } from '~/model';

import type { Experience } from '@modules/content';

/** Career milestones, newest first, as a compact timeline. */
const { experiences } = defineProps<{ experiences: Experience[] }>();

const { t } = useI18n();
</script>

<style scoped>
.home-career {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: var(--dq-space-4);
  padding: 0;
  margin: 0;
  list-style: none;
}

.home-career__item {
  display: grid;
  gap: var(--dq-space-2);
  padding-top: var(--dq-space-4);
  border-top: 2px solid var(--dq-color-line-base);
}

.home-career__item:first-child {
  border-top-color: var(--dq-color-accent-base);
}

.home-career__period {
  color: var(--dq-color-accent-base);
}

.home-career__role {
  color: var(--dq-color-text-muted);
}
</style>
