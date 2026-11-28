<template>
  <aside class="case-meta" :aria-labelledby="headingId">
    <app-card tag="section">
      <template #header>
        <h2 :id="headingId" class="dq-eyebrow">{{ labels.title }}</h2>
      </template>
      <dl class="case-meta__list">
        <div v-for="row in rows" :key="row.id" class="case-meta__row">
          <dt>{{ row.term }}</dt>
          <dd>{{ row.value }}</dd>
        </div>
      </dl>
      <template #footer>
        <app-button :href="missionUrl" :variant="ButtonVariant.SECONDARY" :size="ButtonSize.SM">
          <span aria-hidden="true">◉</span> {{ labels.missionCta }}
        </app-button>
      </template>
    </app-card>
    <p class="case-meta__notice dq-body-sm">{{ labels.notice }}</p>
  </aside>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue';

import { AppButton, AppCard, ButtonSize, ButtonVariant } from '@shared/ui';
import { DemoKind } from '@modules/content';
import type { CaseStudy, Sector } from '@modules/content';

/** Side panel of a case: type, publication status, demo kind, universe sector and a notice. */
const { item, sector, missionUrl } = defineProps<{
  item: CaseStudy;
  sector: Sector | undefined;
  missionUrl: string;
}>();

const { t } = useI18n();
const headingId = useId();

const labels = computed(() => ({
  title: t('case.meta.title'),
  missionCta: t('case.explore.missionCta'),
  notice: t(`case.meta.notice.${item.kind}`),
}));
const demoValue = computed(() =>
  item.publication.demo === DemoKind.NONE
    ? t('case.meta.demoNone')
    : t(`projects.demo.${item.publication.demo}.label`),
);
const rows = computed(() => [
  { id: 'kind', term: t('case.meta.kind'), value: t(`projects.kind.${item.kind}`) },
  {
    id: 'status',
    term: t('case.meta.status'),
    value: t(`projects.status.${item.publication.status}.label`),
  },
  { id: 'demo', term: t('case.meta.demo'), value: demoValue.value },
  { id: 'sector', term: t('case.meta.sector'), value: sector?.name ?? '—' },
]);
</script>

<style scoped>
.case-meta {
  display: grid;
  gap: var(--dq-space-4);
  align-content: start;
}

.case-meta__list {
  display: grid;
  margin: 0;
}

.case-meta__row {
  display: flex;
  gap: var(--dq-space-4);
  align-items: baseline;
  justify-content: space-between;
  padding: var(--dq-space-3) 0;
  border-bottom: 1px solid var(--dq-color-line-soft);
}

.case-meta__row dt {
  font-size: var(--dq-font-size-md);
  color: var(--dq-color-text-muted);
}

.case-meta__row dd {
  margin: 0;
  font-weight: var(--dq-font-weight-semibold);
  text-align: right;
}

.case-meta__notice {
  padding: var(--dq-space-4) var(--dq-space-5);
  color: var(--dq-color-accent-soft);
  border: 1px solid color-mix(in srgb, var(--dq-color-accent-strong) 50%, transparent);
  border-radius: var(--dq-radius-lg);
}
</style>
