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

import type { HomePrinciplesProps } from './HomePrinciples.types.ts';

/** Инженерные принципы из профиля нумерованным списком в две колонки. */
const { principles } = defineProps<HomePrinciplesProps>();
</script>

<style scoped src="./HomePrinciples.css" />
