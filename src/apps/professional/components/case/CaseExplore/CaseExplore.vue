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

    <section v-if="sector" class="case-explore__block">
      <h2 class="dq-eyebrow">{{ labels.sector }}</h2>
      <div class="case-explore__sector">
        <h3 class="dq-title">{{ sector.name }}</h3>
        <p class="case-explore__topic">{{ sector.topic }}</p>
        <p class="case-explore__muted dq-body-sm">{{ sector.summary }}</p>
        <div>
          <app-button :href="missionUrl" :variant="ButtonVariant.SECONDARY">
            <span aria-hidden="true">◉</span> {{ labels.missionCta }}
          </app-button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ButtonLink } from '~/components/ButtonLink';
import { PUBLICATION_STATUS_TONE } from '~/model';
import { computed } from 'vue';

import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppStatusBadge,
  ButtonVariant,
  CardVariant,
  Tone,
} from '@shared/ui';
import { DemoKind } from '@modules/content';
import type { LabExperiment, Sector } from '@modules/content';

/**
 * Explore layer: synthetic lab sandboxes that demonstrate the case and its universe mission.
 * Without approved labs it says so instead of passing a plan off as an implementation.
 */
const { labs, sector, labsTo, missionUrl } = defineProps<{
  labs: LabExperiment[];
  sector: Sector | undefined;
  /** Localized path of the lab section. */
  labsTo: string;
  missionUrl: string;
}>();

const { t } = useI18n();

const labels = computed(() => ({
  labs: t('case.explore.labs'),
  labsLead: t('case.explore.labsLead'),
  labsCta: t('case.explore.labsCta'),
  emptyTitle: t('case.explore.emptyTitle'),
  emptyDescription: t('case.explore.emptyDescription'),
  sector: t('case.explore.sector'),
  missionCta: t('case.explore.missionCta'),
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

<style scoped>
.case-explore {
  display: grid;
  gap: var(--dq-space-8);
}

.case-explore__block {
  display: grid;
  gap: var(--dq-space-4);
}

.case-explore__muted {
  color: var(--dq-color-text-muted);
}

.case-explore__labs {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
  gap: var(--dq-space-3);
  padding: 0;
  margin: 0;
  list-style: none;
}

.case-explore__sector {
  display: grid;
  gap: var(--dq-space-2);
  padding: var(--dq-space-5);
  border: 1px solid var(--dq-color-line-base);
  border-radius: var(--dq-radius-lg);
}

.case-explore__topic {
  font-weight: var(--dq-font-weight-semibold);
  color: var(--dq-color-accent-soft);
}
</style>
