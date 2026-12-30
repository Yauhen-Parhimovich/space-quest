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
import { CASE_STATUS_TONE, LEGEND_DEMO_KINDS, LEGEND_STATUSES } from '~/model';
import type { CaseStatus } from '~/model';

import { AppStatusBadge, Tone } from '@shared/ui';
import type { DemoKind } from '@modules/content';

/** Что означает каждый бейдж статуса и демо в каталоге. */
const { t } = useI18n();

function getStatusTone(status: CaseStatus): Tone {
  return CASE_STATUS_TONE[status];
}

function getStatusLabel(status: CaseStatus): string {
  return t(`projects.status.${status}.label`);
}

function getStatusDescription(status: CaseStatus): string {
  return t(`projects.status.${status}.description`);
}

function getDemoLabel(demo: DemoKind): string {
  return t(`projects.demo.${demo}.label`);
}

function getDemoDescription(demo: DemoKind): string {
  return t(`projects.demo.${demo}.description`);
}
</script>

<style scoped src="./ProjectsStatusLegend.css" />
