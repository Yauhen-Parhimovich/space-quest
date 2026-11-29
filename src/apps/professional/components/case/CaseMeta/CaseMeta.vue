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
      <template v-if="missionUrl" #footer>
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

import type { CaseMetaProps } from './CaseMeta.types.ts';

/** Боковая панель кейса: тип, статус публикации, вид демо, сектор вселенной и примечание. */
const { item, sector, missionUrl } = defineProps<CaseMetaProps>();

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

<style scoped src="./CaseMeta.css" />
