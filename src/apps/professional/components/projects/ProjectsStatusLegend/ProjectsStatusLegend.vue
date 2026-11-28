<template>
  <dl class="projects-status-legend">
    <div v-for="status in LEGEND_STATUSES" :key="status" class="projects-status-legend__item">
      <dt>
        <app-status-badge :tone="getStatusTone(status)">{{
          getStatusLabel(status)
        }}</app-status-badge>
      </dt>
      <dd class="dq-body-sm">{{ getStatusDescription(status) }}</dd>
    </div>
    <div v-for="demo in LEGEND_DEMO_KINDS" :key="demo" class="projects-status-legend__item">
      <dt>
        <app-status-badge :tone="Tone.ACCENT">{{ getDemoLabel(demo) }}</app-status-badge>
      </dt>
      <dd class="dq-body-sm">{{ getDemoDescription(demo) }}</dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
import { LEGEND_DEMO_KINDS, LEGEND_STATUSES, PUBLICATION_STATUS_TONE } from '~/model';

import { AppStatusBadge, Tone } from '@shared/ui';
import type { DemoKind, PublicationStatus } from '@modules/content';

/** What every status and demo badge in the catalogue means. */
const { t } = useI18n();

function getStatusTone(status: PublicationStatus): Tone {
  return PUBLICATION_STATUS_TONE[status];
}

function getStatusLabel(status: PublicationStatus): string {
  return t(`projects.status.${status}.label`);
}

function getStatusDescription(status: PublicationStatus): string {
  return t(`projects.status.${status}.description`);
}

function getDemoLabel(demo: DemoKind): string {
  return t(`projects.demo.${demo}.label`);
}

function getDemoDescription(demo: DemoKind): string {
  return t(`projects.demo.${demo}.description`);
}
</script>

<style scoped>
.projects-status-legend {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: var(--dq-space-4) var(--dq-space-6);
  margin: 0;
}

.projects-status-legend__item {
  display: grid;
  gap: var(--dq-space-2);
  align-content: start;
}

.projects-status-legend__item dd {
  margin: 0;
  color: var(--dq-color-text-muted);
}
</style>
