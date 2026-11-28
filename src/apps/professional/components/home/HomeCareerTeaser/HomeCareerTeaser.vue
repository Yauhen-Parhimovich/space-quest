<template>
  <ol class="home-career" role="list">
    <li v-for="experience in experiences" :key="experience.id" class="home-career__item">
      <p class="home-career__period dq-mono">
        {{ getPeriod(experience) }}
      </p>
      <h3 class="dq-title">{{ experience.organization }}</h3>
      <p class="home-career__role">{{ experience.role }}</p>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { toYear } from '~/model';

import type { Experience } from '@modules/content';

import type { HomeCareerTeaserProps } from './HomeCareerTeaser.types.ts';

/** Career milestones, newest first, as a compact timeline. */
const { experiences } = defineProps<HomeCareerTeaserProps>();

const { t } = useI18n();

/** `2019 — 2023`, or `2023 — now` for the current role. */
function getPeriod({ period }: Experience): string {
  const end = period.end === undefined ? t('home.career.present') : toYear(period.end);
  return `${toYear(period.start)} — ${end}`;
}
</script>

<style scoped src="./HomeCareerTeaser.css" />
