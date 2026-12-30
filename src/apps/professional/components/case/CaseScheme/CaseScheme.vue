<template>
  <section class="case-scheme" :aria-labelledby="headingId">
    <h2 :id="headingId" class="dq-eyebrow">{{ title }}</h2>
    <ol class="case-scheme__steps" role="list">
      <li v-for="step in steps" :key="step.name" class="case-scheme__step">
        <h3 class="dq-subtitle case-scheme__name">{{ step.name }}</h3>
        <p class="dq-body-sm case-scheme__muted">{{ step.note }}</p>
      </li>
    </ol>
    <p class="dq-caption">{{ note }}</p>
  </section>
</template>

<script setup lang="ts">
import { useId } from 'vue';

import type { CaseSchemeProps } from './CaseScheme.types.ts';

/** Обобщённая схема кейса: шаги потока данных по порядку, стрелки между ними рисует CSS. */
const { title, note, steps } = defineProps<CaseSchemeProps>();

const headingId = useId();
</script>

<style scoped src="./CaseScheme.css" />
