<template>
  <AppCard tag="li" class="projects-case-tile">
    <template #header>
      <p class="dq-eyebrow">{{ kindLabel }}</p>
    </template>
    <h3 class="dq-title">{{ item.label }}</h3>
    <p class="projects-case-tile__title">{{ item.title }}</p>
    <p class="projects-case-tile__summary dq-body-sm">{{ item.summary }}</p>
    <template #footer>
      <AppStatusBadge :tone="statusTone">{{ statusLabel }}</AppStatusBadge>
      <AppStatusBadge v-if="hasDemoBadge" :tone="Tone.ACCENT">{{ demoLabel }}</AppStatusBadge>
      <AppTag v-for="tech in item.stack" :key="tech">{{ tech }}</AppTag>
    </template>
  </AppCard>
</template>

<script setup lang="ts">
import { PUBLICATION_STATUS_TONE } from '~/model';
import { computed } from 'vue';

import { AppCard, AppStatusBadge, AppTag, Tone } from '@shared/ui';
import { DemoKind } from '@modules/content';
import type { CaseStudy } from '@modules/content';

/** Catalogue entry with honest status badges. Becomes a link to the case page in plan step 3.4. */
const { item } = defineProps<{ item: CaseStudy }>();

const { t } = useI18n();

const kindLabel = computed(() => t(`projects.kind.${item.kind}`));
const statusTone = computed(() => PUBLICATION_STATUS_TONE[item.publication.status]);
const statusLabel = computed(() => t(`projects.status.${item.publication.status}.label`));
const hasDemoBadge = computed(() => item.publication.demo !== DemoKind.NONE);
const demoLabel = computed(() => t(`projects.demo.${item.publication.demo}.label`));
</script>

<style scoped>
.projects-case-tile__title {
  font-weight: var(--dq-font-weight-semibold);
}

.projects-case-tile__summary {
  color: var(--dq-color-text-muted);
}
</style>
