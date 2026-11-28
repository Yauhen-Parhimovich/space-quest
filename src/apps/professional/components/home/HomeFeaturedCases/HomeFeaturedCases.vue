<template>
  <ul class="home-featured" role="list">
    <AppCard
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
        <NuxtLink class="app-card-link home-featured__link" :to="caseTo">{{ item.title }}</NuxtLink>
      </h3>
      <p class="home-featured__summary">{{ item.summary }}</p>
      <template #footer>
        <AppTag v-for="tech in item.stack" :key="tech">{{ tech }}</AppTag>
      </template>
      <span class="home-featured__digit" aria-hidden="true">{{ toOrdinal(index) }}</span>
    </AppCard>
  </ul>
</template>

<script setup lang="ts">
import { toOrdinal } from '~/model';

import { AppCard, AppTag, CardVariant } from '@shared/ui';
import type { CaseStudy } from '@modules/content';

/** Featured case stories. Until the case pages land (plan step 3.4) cards lead to the catalogue. */
const { cases, caseTo } = defineProps<{ cases: CaseStudy[]; caseTo: string }>();
</script>

<style scoped>
.home-featured {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: var(--dq-space-4);
  padding: 0;
  margin: 0;
  list-style: none;
}

.home-featured__link {
  color: inherit;
  text-decoration: none;
}

.home-featured__summary {
  max-width: 44ch;
  color: var(--dq-color-text-muted);
}

.home-featured__digit {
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
