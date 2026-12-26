<template>
  <div v-if="item" class="case-page">
    <header class="case-page__head">
      <div class="case-page__intro">
        <p class="dq-eyebrow">{{ labels.eyebrow }}</p>
        <h1 class="dq-heading-lg">{{ item.label }}</h1>
        <p class="dq-lead case-page__lead">{{ item.summary }}</p>
      </div>
      <button-link :to="paths.projects" :variant="ButtonVariant.SECONDARY" :size="ButtonSize.SM">
        <span aria-hidden="true">←</span> {{ labels.back }}
      </button-link>
    </header>

    <div class="case-page__layout">
      <div class="case-page__main">
        <app-card :variant="CardVariant.FEATURED">
          <template #header>
            <p class="dq-eyebrow">{{ labels.kind }}</p>
          </template>
          <p class="dq-heading-md">{{ item.title }}</p>
          <template #footer>
            <app-tag v-for="tech in item.stack" :key="tech">{{ tech }}</app-tag>
          </template>
        </app-card>

        <app-tabs v-model="layer" :tabs="tabs" :label="labels.layers">
          <case-brief v-if="isBriefLayer" :brief="item.brief" />
          <case-engineering
            v-else-if="isEngineeringLayer"
            :engineering="item.engineering"
            :solutions="relations.solutions"
            :competencies="relations.competencies"
          />
          <case-explore
            v-else
            :labs="relations.labs"
            :sector="relations.sector"
            :labs-to="paths.lab"
            :mission-url="missionUrl"
          />
          <div v-if="hasNextLayer" class="case-page__next">
            <app-button @click="handleNextLayer">
              {{ nextLayerLabel }} <span aria-hidden="true">↗</span>
            </app-button>
          </div>
        </app-tabs>
      </div>

      <case-meta
        :item="item"
        :sector="relations.sector"
        :sandboxes="sandboxes"
        :mission-url="missionUrl"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ButtonLink, CaseBrief, CaseEngineering, CaseExplore, CaseMeta } from '~/components';
import { useContentBundle, usePageSeo, useRouteHashModel, useShellNav } from '~/composables';
import {
  buildLabEntries,
  CASE_LAYERS,
  CaseLayer,
  getCaseBySlug,
  getCaseRelations,
  getCaseSandboxes,
  getMissionUrl,
  getNextLayer,
  Section,
} from '~/model';
import { computed } from 'vue';
import type { CaseRelations } from '~/model';

import {
  AppButton,
  AppCard,
  AppTabs,
  AppTag,
  ButtonSize,
  ButtonVariant,
  CardVariant,
} from '@shared/ui';

const { t } = useI18n();
const route = useRoute();
const { getLocalizedPath } = useShellNav();
const { spaceUrl, spaceEnabled } = useRuntimeConfig().public;
const { data: content } = await useContentBundle();

const slug = computed(() => {
  const { slug: value } = route.params;
  return typeof value === 'string' ? value : '';
});
const item = computed(() => getCaseBySlug(content.value?.caseStudies ?? [], slug.value));

if (!item.value) {
  throw createError({ statusCode: 404, statusMessage: 'Case study not found', fatal: true });
}

// Глубокая ссылка на любой слой (`#engineering`, `#explore`) без чтения предыдущих.
const layer = useRouteHashModel(CASE_LAYERS, CaseLayer.BRIEF);

const labels = computed(() => ({
  eyebrow: t('case.eyebrow', { id: item.value?.id ?? '' }),
  back: t('case.back'),
  kind: t(`projects.kind.${item.value?.kind ?? 'engineering'}`),
  layers: t('case.layers.label'),
}));
const paths = computed(() => ({
  projects: getLocalizedPath(Section.PROJECTS),
  lab: getLocalizedPath(Section.LAB),
}));
const tabs = computed(() => CASE_LAYERS.map((id) => ({ id, label: t(`case.layers.${id}`) })));
const relations = computed<CaseRelations>(() =>
  content.value && item.value
    ? getCaseRelations(content.value, item.value)
    : { solutions: [], competencies: [], labs: [], sector: undefined },
);
const sandboxes = computed(() =>
  content.value && item.value
    ? getCaseSandboxes(buildLabEntries(content.value.caseStudies, content.value.labs), item.value)
    : [],
);
/** Без готового Space ссылка на миссию не показывается. */
const missionUrl = computed(() =>
  spaceEnabled && item.value ? getMissionUrl(spaceUrl, item.value.id) : undefined,
);
const isBriefLayer = computed(() => layer.value === CaseLayer.BRIEF);
const isEngineeringLayer = computed(() => layer.value === CaseLayer.ENGINEERING);
const nextLayer = computed(() => getNextLayer(layer.value));
const hasNextLayer = computed(() => nextLayer.value !== undefined);
const nextLayerLabel = computed(() =>
  nextLayer.value === undefined ? '' : t(`case.layers.next.${nextLayer.value}`),
);

function handleNextLayer(): void {
  if (nextLayer.value !== undefined) {
    layer.value = nextLayer.value;
  }
}

usePageSeo(
  () => item.value?.label ?? '',
  () => item.value?.summary ?? '',
);
</script>

<style scoped src="./[slug].css" />
