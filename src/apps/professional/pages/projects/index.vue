<template>
  <div v-if="content" class="projects-page">
    <header class="projects-page__head">
      <p class="dq-eyebrow">{{ labels.eyebrow }}</p>
      <h1 class="dq-heading-lg">
        {{ labels.title }}
        <span class="projects-page__accent">{{ labels.titleAccent }}</span>
      </h1>
      <p class="dq-lead projects-page__lead">{{ labels.lead }}</p>
    </header>

    <section class="projects-page__section" :aria-labelledby="sections.featured.headingId">
      <AppSectionHeader v-bind="sections.featured" />
      <FeaturedCases :cases="featuredCases" />
    </section>

    <section class="projects-page__section" :aria-labelledby="sections.catalogue.headingId">
      <AppSectionHeader v-bind="sections.catalogue">
        <template #action>
          <p class="dq-meta" aria-live="polite">{{ countLabel }}</p>
        </template>
      </AppSectionHeader>
      <ProjectsFilterBar v-model:filter="filter" v-model:search="search" :disabled="isPending" />
      <ul v-if="hasResults" class="projects-page__list" role="list">
        <ProjectsCaseTile v-for="item in visibleCases" :key="item.id" :item="item" />
      </ul>
      <AppEmptyState v-else :title="labels.emptyTitle" :description="labels.emptyDescription">
        <template #action>
          <AppButton :variant="ButtonVariant.SECONDARY" @click="handleReset">
            {{ labels.reset }}
          </AppButton>
        </template>
      </AppEmptyState>
      <p class="projects-page__note dq-body-sm">{{ labels.note }}</p>
    </section>

    <section class="projects-page__section" :aria-labelledby="sections.legend.headingId">
      <AppSectionHeader v-bind="sections.legend" />
      <ProjectsStatusLegend />
    </section>
  </div>
</template>

<script setup lang="ts">
import {
  FeaturedCases,
  ProjectsCaseTile,
  ProjectsFilterBar,
  ProjectsStatusLegend,
} from '~/components';
import { useContentBundle, usePageSeo } from '~/composables';
import {
  buildCatalogueQuery,
  CaseFilter,
  FEATURED_CASE_IDS,
  filterCases,
  getFeaturedCases,
  toCatalogueState,
} from '~/model';
import { computed, onMounted, ref } from 'vue';
import type { CatalogueState } from '~/model';

import { AppButton, AppEmptyState, AppSectionHeader, ButtonVariant } from '@shared/ui';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const { data: content } = await useContentBundle();

// The prerendered HTML has no query: apply the URL state only after hydration to keep them equal.
const isHydrated = ref(false);

const state = computed<CatalogueState>(() =>
  isHydrated.value ? toCatalogueState(route.query) : { filter: CaseFilter.ALL, search: '' },
);

const filter = computed({
  get: () => state.value.filter,
  set: (value: CaseFilter) => updateState({ ...state.value, filter: value }),
});
const search = computed({
  get: () => state.value.search,
  set: (value: string) => updateState({ ...state.value, search: value }),
});

const labels = computed(() => ({
  eyebrow: t('projects.eyebrow'),
  title: t('projects.title'),
  titleAccent: t('projects.titleAccent'),
  lead: t('projects.lead'),
  emptyTitle: t('projects.empty.title'),
  emptyDescription: t('projects.empty.description'),
  reset: t('projects.empty.reset'),
  note: t('projects.catalogue.note'),
}));
const sections = computed(() => ({
  featured: {
    headingId: 'projects-featured-title',
    eyebrow: t('projects.featured.eyebrow'),
    title: t('projects.featured.title'),
  },
  catalogue: {
    headingId: 'projects-catalogue-title',
    eyebrow: t('projects.catalogue.eyebrow'),
    title: t('projects.catalogue.title'),
  },
  legend: {
    headingId: 'projects-legend-title',
    eyebrow: t('projects.legend.eyebrow'),
    title: t('projects.legend.title'),
  },
}));
// Controls stay disabled until hydration, so early input is not lost.
const isPending = computed(() => !isHydrated.value);
const featuredCases = computed(() =>
  getFeaturedCases(content.value?.caseStudies ?? [], FEATURED_CASE_IDS),
);
const visibleCases = computed(() => filterCases(content.value?.caseStudies ?? [], state.value));
const hasResults = computed(() => visibleCases.value.length > 0);
const countLabel = computed(() =>
  t('projects.catalogue.count', { count: visibleCases.value.length }, visibleCases.value.length),
);

function updateState(next: CatalogueState): void {
  void router.replace({ query: buildCatalogueQuery(next) });
}

function handleReset(): void {
  updateState({ filter: CaseFilter.ALL, search: '' });
}

onMounted(() => {
  isHydrated.value = true;
});

usePageSeo(
  () => t('nav.projects'),
  () => t('projects.lead'),
);
</script>

<style scoped>
.projects-page {
  display: grid;
  gap: clamp(var(--dq-space-10), 6vw, var(--dq-space-16));
}

.projects-page__head {
  display: grid;
  gap: var(--dq-space-4);
}

.projects-page__accent {
  color: var(--dq-color-accent-strong);
}

.projects-page__lead {
  max-width: 60ch;
  color: var(--dq-color-text-muted);
}

.projects-page__section {
  display: grid;
  gap: var(--dq-space-6);
}

.projects-page__list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  gap: var(--dq-space-4);
  padding: 0;
  margin: 0;
  list-style: none;
}

.projects-page__note {
  max-width: 72ch;
  padding: var(--dq-space-4) var(--dq-space-5);
  color: var(--dq-color-text-muted);
  border: 1px dashed var(--dq-color-line-base);
  border-radius: var(--dq-radius-lg);
}
</style>
