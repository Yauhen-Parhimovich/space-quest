<template>
  <app-card tag="li" class="projects-case-tile" interactive>
    <template #header>
      <p class="dq-eyebrow">{{ kindLabel }}</p>
    </template>
    <h3 class="dq-title">
      <nuxt-link class="app-card-link projects-case-tile__link" :to="caseTo">
        {{ item.label }}
      </nuxt-link>
    </h3>
    <p class="projects-case-tile__title">{{ item.title }}</p>
    <p class="projects-case-tile__summary dq-body-sm">{{ item.summary }}</p>
    <template #footer>
      <app-status-badge :tone="statusTone">{{ statusLabel }}</app-status-badge>
      <app-status-badge v-if="hasDemoBadge" :tone="Tone.ACCENT">{{ demoLabel }}</app-status-badge>
      <app-tag v-for="tech in item.stack" :key="tech">{{ tech }}</app-tag>
    </template>
  </app-card>
</template>

<script setup lang="ts">
import { getCasePath, PUBLICATION_STATUS_TONE } from '~/model';
import { computed } from 'vue';

import { AppCard, AppStatusBadge, AppTag, Tone } from '@shared/ui';
import { DemoKind } from '@modules/content';
import type { CaseStudy } from '@modules/content';

/** Catalogue entry with honest status badges; the whole card links to the case page. */
const { item } = defineProps<{ item: CaseStudy }>();

const { t } = useI18n();
const localePath = useLocalePath();

const caseTo = computed(() => localePath(getCasePath(item.slug)));
const kindLabel = computed(() => t(`projects.kind.${item.kind}`));
const statusTone = computed(() => PUBLICATION_STATUS_TONE[item.publication.status]);
const statusLabel = computed(() => t(`projects.status.${item.publication.status}.label`));
const hasDemoBadge = computed(() => item.publication.demo !== DemoKind.NONE);
const demoLabel = computed(() => t(`projects.demo.${item.publication.demo}.label`));
</script>

<style scoped>
.projects-case-tile__link {
  color: inherit;
  text-decoration: none;
}

.projects-case-tile__title {
  font-weight: var(--dq-font-weight-semibold);
}

.projects-case-tile__summary {
  color: var(--dq-color-text-muted);
}
</style>
