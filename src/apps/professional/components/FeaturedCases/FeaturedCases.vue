<template>
  <ul class="featured-cases" role="list">
    <app-card
      v-for="(item, index) in cases"
      :key="item.id"
      tag="li"
      :variant="CardVariant.FEATURED"
      interactive
    >
      <template #header>
        <p class="dq-eyebrow">{{ item.label }}</p>
      </template>
      <h3 class="dq-title">
        <nuxt-link class="app-card-link featured-cases__link" :to="getCaseTo(item)">
          {{ item.title }}
        </nuxt-link>
      </h3>
      <p class="featured-cases__summary">{{ item.summary }}</p>
      <template #footer>
        <app-tag v-for="tech in item.stack" :key="tech">{{ tech }}</app-tag>
      </template>
      <span class="featured-cases__digit" aria-hidden="true">{{ toOrdinal(index) }}</span>
    </app-card>
  </ul>
</template>

<script setup lang="ts">
import { getCasePath, toOrdinal } from '~/model';

import { AppCard, AppTag, CardVariant } from '@shared/ui';
import type { CaseStudy } from '@modules/content';

import type { FeaturedCasesProps } from './FeaturedCases.types.ts';

/** Избранные кейсы крупными редакционными карточками; вся карточка ведёт на страницу кейса. */
const { cases } = defineProps<FeaturedCasesProps>();

const localePath = useLocalePath();

function getCaseTo({ slug }: CaseStudy): string {
  return localePath(getCasePath(slug));
}
</script>

<style scoped src="./FeaturedCases.css" />
