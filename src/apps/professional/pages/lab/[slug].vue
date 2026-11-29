<template>
  <div v-if="entry" class="lab-entry-page">
    <header class="lab-entry-page__head">
      <div class="lab-entry-page__intro">
        <p class="dq-eyebrow">{{ labels.eyebrow }}</p>
        <h1 class="dq-heading-lg">{{ entry.title }}</h1>
        <p class="dq-lead lab-entry-page__lead">{{ entry.summary }}</p>
        <div class="lab-entry-page__meta">
          <app-status-badge :tone="statusTone">{{ labels.status }}</app-status-badge>
          <text-link v-if="hasCase" :to="paths.case">{{ labels.case }}</text-link>
        </div>
      </div>
      <button-link :to="paths.lab" :variant="ButtonVariant.SECONDARY" :size="ButtonSize.SM">
        <span aria-hidden="true">←</span> {{ labels.back }}
      </button-link>
    </header>

    <lab-demo-host
      v-if="demo"
      :key="locale"
      v-model:tab="tab"
      :demo="demo"
      :locale="locale"
      :labels="workspaceLabels"
    />
    <app-empty-state v-else :title="labels.plannedTitle" :description="labels.plannedDescription">
      <template #action>
        <button-link :to="paths.lab" :variant="ButtonVariant.SECONDARY">
          {{ labels.back }}
        </button-link>
      </template>
    </app-empty-state>
  </div>
</template>

<script setup lang="ts">
import { ButtonLink, TextLink } from '~/components';
import {
  useContentBundle,
  useLabLabels,
  usePageSeo,
  useRouteHashModel,
  useShellNav,
} from '~/composables';
import {
  buildLabEntries,
  getCasePath,
  getLabEntryBySlug,
  LAB_STATUS_TONE,
  LAB_WORKSPACE_TABS,
  LabEntryStatus,
  Section,
} from '~/model';
import { computed } from 'vue';

import { AppEmptyState, AppStatusBadge, ButtonSize, ButtonVariant } from '@shared/ui';
import { WorkspaceTab } from '@modules/lab';
import { LabDemoHost } from '@modules/lab-demos';

const { t, locale } = useI18n();
const route = useRoute();
const localePath = useLocalePath();
const { getLocalizedPath } = useShellNav();
const { data: content } = await useContentBundle();
const workspaceLabels = useLabLabels();
const tab = useRouteHashModel(LAB_WORKSPACE_TABS, WorkspaceTab.DEMO);

const slug = computed(() => {
  const { slug: value } = route.params;
  return typeof value === 'string' ? value : '';
});
const entry = computed(() =>
  getLabEntryBySlug(
    buildLabEntries(content.value?.caseStudies ?? [], content.value?.labs ?? []),
    slug.value,
  ),
);

if (!entry.value) {
  throw createError({ statusCode: 404, statusMessage: 'Lab experiment not found', fatal: true });
}

const labels = computed(() => ({
  eyebrow: t('lab.entry.eyebrow', { id: entry.value?.id ?? '' }),
  back: t('lab.entry.back'),
  case: t('lab.entry.case'),
  status: t(`lab.status.${entry.value?.status ?? LabEntryStatus.PLANNED}`),
  plannedTitle: t('lab.entry.plannedTitle'),
  plannedDescription: t('lab.entry.plannedDescription'),
}));
const statusTone = computed(() => LAB_STATUS_TONE[entry.value?.status ?? LabEntryStatus.PLANNED]);
const demo = computed(() => entry.value?.demo);
/** Ссылка на кейс есть только у песочницы кейса; у экспериментов Engineering Lab кейса нет. */
const hasCase = computed(() => entry.value?.caseSlug !== undefined);
const paths = computed(() => ({
  lab: getLocalizedPath(Section.LAB),
  case: localePath(getCasePath(entry.value?.caseSlug ?? '')),
}));

usePageSeo(
  () => entry.value?.title ?? '',
  () => entry.value?.summary ?? '',
);
</script>

<style scoped src="./[slug].css" />
