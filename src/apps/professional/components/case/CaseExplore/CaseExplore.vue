<template>
  <div class="case-explore">
    <section class="case-explore__block">
      <h2 class="dq-eyebrow">{{ labels.labs }}</h2>
      <template v-if="hasLabs">
        <p class="case-explore__muted dq-body-sm">{{ labels.labsLead }}</p>
        <ul class="case-explore__labs" role="list">
          <app-card v-for="lab in labCards" :key="lab.id" tag="li" :variant="CardVariant.COMPACT">
            <h3 class="dq-subtitle">{{ lab.title }}</h3>
            <p class="case-explore__muted dq-body-sm">{{ lab.summary }}</p>
            <template #footer>
              <app-status-badge :tone="lab.statusTone">{{ lab.statusLabel }}</app-status-badge>
              <app-status-badge v-if="lab.hasDemoBadge" :tone="Tone.ACCENT">
                {{ lab.demoLabel }}
              </app-status-badge>
            </template>
          </app-card>
        </ul>
        <div>
          <button-link :to="labsTo" :variant="ButtonVariant.SECONDARY">
            {{ labels.labsCta }} <span aria-hidden="true">↗</span>
          </button-link>
        </div>
      </template>
      <app-empty-state v-else :title="labels.emptyTitle" :description="labels.emptyDescription" />
    </section>
  </div>
</template>

<script setup lang="ts">
import { ButtonLink } from '~/components/ButtonLink';
import { PUBLICATION_STATUS_TONE } from '~/model';
import { computed } from 'vue';

import {
  AppCard,
  AppEmptyState,
  AppStatusBadge,
  ButtonVariant,
  CardVariant,
  Tone,
} from '@shared/ui';
import { DemoKind } from '@modules/content';

import type { CaseExploreProps } from './CaseExplore.types.ts';

/**
 * Слой «исследовать»: синтетические лабораторные песочницы, демонстрирующие кейс. Без одобренных
 * лабораторий так и сообщает, не выдавая план за реализацию.
 */
const { labs, labsTo } = defineProps<CaseExploreProps>();

const { t } = useI18n();

const labels = computed(() => ({
  labs: t('case.explore.labs'),
  labsLead: t('case.explore.labsLead'),
  labsCta: t('case.explore.labsCta'),
  emptyTitle: t('case.explore.emptyTitle'),
  emptyDescription: t('case.explore.emptyDescription'),
}));
const hasLabs = computed(() => labs.length > 0);
const labCards = computed(() =>
  labs.map(({ id, title, summary, publication: { status, demo } }) => ({
    id,
    title,
    summary,
    statusTone: PUBLICATION_STATUS_TONE[status],
    statusLabel: t(`projects.status.${status}.label`),
    hasDemoBadge: demo !== DemoKind.NONE,
    demoLabel: t(`projects.demo.${demo}.label`),
  })),
);
</script>

<style scoped src="./CaseExplore.css" />
