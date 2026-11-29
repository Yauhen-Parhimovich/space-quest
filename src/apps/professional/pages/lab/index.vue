<template>
  <div v-if="content" class="lab-page">
    <header class="lab-page__head">
      <p class="dq-eyebrow">{{ labels.eyebrow }}</p>
      <h1 class="dq-heading-lg">
        {{ labels.title }}
        <span class="lab-page__accent">{{ labels.titleAccent }}</span>
      </h1>
      <p class="dq-lead lab-page__lead">{{ labels.lead }}</p>
    </header>

    <section class="lab-page__section" :aria-labelledby="sections.catalogue.headingId">
      <app-section-header v-bind="sections.catalogue">
        <template #action>
          <p class="dq-meta" aria-live="polite">{{ countLabel }}</p>
        </template>
      </app-section-header>
      <lab-filter-bar v-model:filter="filter" :disabled="isPending" />
      <ul v-if="hasResults" class="lab-page__list" role="list">
        <lab-entry-tile v-for="item in visibleEntries" :key="item.id" :item="item" />
      </ul>
      <app-empty-state v-else :title="labels.emptyTitle" :description="labels.emptyDescription">
        <template #action>
          <app-button :variant="ButtonVariant.SECONDARY" @click="handleReset">
            {{ labels.reset }}
          </app-button>
        </template>
      </app-empty-state>
      <p class="lab-page__note dq-body-sm">{{ labels.note }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { LabEntryTile, LabFilterBar } from '~/components';
import { useContentBundle, usePageSeo } from '~/composables';
import {
  buildLabCatalogueQuery,
  buildLabEntries,
  filterLabEntries,
  LabFilter,
  toLabCatalogueState,
} from '~/model';
import { computed, onMounted, ref } from 'vue';
import type { LabCatalogueState } from '~/model';

import { AppButton, AppEmptyState, AppSectionHeader, ButtonVariant } from '@shared/ui';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const { data: content } = await useContentBundle();

// В предрендеренном HTML нет query: состояние URL применяем после гидрации, чтобы они совпали.
const isHydrated = ref(false);

const state = computed<LabCatalogueState>(() =>
  isHydrated.value ? toLabCatalogueState(route.query) : { filter: LabFilter.ALL },
);

const filter = computed({
  get: () => state.value.filter,
  set: (value: LabFilter) => updateState({ filter: value }),
});

const labels = computed(() => ({
  eyebrow: t('lab.eyebrow'),
  title: t('lab.title'),
  titleAccent: t('lab.titleAccent'),
  lead: t('lab.lead'),
  emptyTitle: t('lab.empty.title'),
  emptyDescription: t('lab.empty.description'),
  reset: t('lab.empty.reset'),
  note: t('lab.catalogue.note'),
}));
const sections = computed(() => ({
  catalogue: {
    headingId: 'lab-catalogue-title',
    eyebrow: t('lab.catalogue.eyebrow'),
    title: t('lab.catalogue.title'),
  },
}));
// Элементы управления отключены до гидрации, чтобы ранний ввод не терялся.
const isPending = computed(() => !isHydrated.value);
const entries = computed(() =>
  buildLabEntries(content.value?.caseStudies ?? [], content.value?.labs ?? []),
);
const visibleEntries = computed(() => filterLabEntries(entries.value, state.value));
const hasResults = computed(() => visibleEntries.value.length > 0);
const countLabel = computed(() =>
  t('lab.catalogue.count', { count: visibleEntries.value.length }, visibleEntries.value.length),
);

function updateState(next: LabCatalogueState): void {
  void router.replace({ query: buildLabCatalogueQuery(next) });
}

function handleReset(): void {
  updateState({ filter: LabFilter.ALL });
}

onMounted(() => {
  isHydrated.value = true;
});

usePageSeo(
  () => t('nav.lab'),
  () => t('lab.lead'),
);
</script>

<style scoped src="./index.css" />
