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

/** Featured case stories as large editorial cards; the whole card links to the case page. */
const { cases } = defineProps<{ cases: CaseStudy[] }>();

const localePath = useLocalePath();

function getCaseTo({ slug }: CaseStudy): string {
  return localePath(getCasePath(slug));
}
</script>

<style scoped>
.featured-cases {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: var(--dq-space-4);
  padding: 0;
  margin: 0;
  list-style: none;
}

.featured-cases__link {
  color: inherit;
  text-decoration: none;
}

.featured-cases__summary {
  max-width: 44ch;
  color: var(--dq-color-text-muted);
}

.featured-cases__digit {
  position: absolute;
  top: var(--dq-space-4);
  right: var(--dq-space-5);
  font-size: var(--dq-font-size-heading-lg);
  font-weight: var(--dq-font-weight-heavy);
  line-height: var(--dq-font-leading-none);
  color: var(--dq-color-accent-base);
  pointer-events: none;
  opacity: 0.12;
}
</style>
