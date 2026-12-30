<template>
  <div v-if="item" class="case-page">
    <header class="case-page__head">
      <div class="case-page__bar">
        <p class="dq-eyebrow">{{ labels.eyebrow }}</p>
        <button-link :to="paths.projects" :variant="ButtonVariant.SECONDARY" :size="ButtonSize.SM">
          <span aria-hidden="true">←</span> {{ labels.back }}
        </button-link>
      </div>
      <h1 class="dq-heading-md case-page__title">{{ item.title }}</h1>
      <p class="dq-lead case-page__lead">{{ item.summary }}</p>
    </header>

    <div class="case-page__layout">
      <div class="case-page__main">
        <app-tabs v-model="layer" :tabs="tabs" :label="labels.layers">
          <case-brief v-if="isBriefLayer" :brief="item.brief" />
          <case-engineering
            v-else-if="isEngineeringLayer"
            :engineering="item.engineering"
            :solutions="relations.solutions"
            :competencies="relations.competencies"
          />
          <case-explore v-else :sandboxes="sandboxes" :labs-to="paths.lab" />
          <div v-if="hasNextLayer" class="case-page__next">
            <app-button @click="handleNextLayer">
              {{ nextLayerLabel }} <span aria-hidden="true">→</span>
            </app-button>
          </div>
        </app-tabs>
      </div>

      <case-meta :item="item" :sandboxes="sandboxes" :mission-url="missionUrl" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ButtonLink, CaseBrief, CaseEngineering, CaseExplore, CaseMeta } from '~/components';
import {
  useContentBundle,
  useJsonLd,
  usePageSeo,
  useRouteHashModel,
  useShellNav,
} from '~/composables';
import {
  buildCaseJsonLd,
  buildLabEntries,
  CaseLayer,
  getCaseBySlug,
  getCaseLayers,
  getCasePath,
  getCaseRelations,
  getCaseSandboxes,
  getMissionUrl,
  getNextLayer,
  Section,
} from '~/model';
import { computed } from 'vue';
import type { CaseRelations } from '~/model';

import { AppButton, AppTabs, ButtonSize, ButtonVariant } from '@shared/ui';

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

const sandboxes = computed(() =>
  content.value && item.value
    ? getCaseSandboxes(buildLabEntries(content.value.caseStudies, content.value.labs), item.value)
    : [],
);
const layers = computed(() => getCaseLayers(sandboxes.value));
// Глубокая ссылка на любой слой (`#engineering`, `#explore`) без чтения предыдущих; слоя,
// которого у кейса нет, — на «Обзор». Другой кейс — новый экземпляр страницы, список не меняется.
const layer = useRouteHashModel(layers.value, CaseLayer.BRIEF);

const labels = computed(() => ({
  // Кодовое имя кейса — малой подписью: заголовок страницы один, на языке локали.
  eyebrow: `${t(`case.eyebrow.${item.value?.kind ?? 'engineering'}`)} · ${item.value?.label ?? ''}`,
  back: t('case.back'),
  layers: t('case.layers.label'),
}));
const paths = computed(() => ({
  projects: getLocalizedPath(Section.PROJECTS),
  lab: getLocalizedPath(Section.LAB),
}));
const tabs = computed(() => layers.value.map((id) => ({ id, label: t(`case.layers.${id}`) })));
const relations = computed<CaseRelations>(() =>
  content.value && item.value
    ? getCaseRelations(content.value, item.value)
    : { solutions: [], competencies: [] },
);
/** Без готового Space ссылка на миссию не показывается. */
const missionUrl = computed(() =>
  spaceEnabled && item.value ? getMissionUrl(spaceUrl, item.value.id) : undefined,
);
const isBriefLayer = computed(() => layer.value === CaseLayer.BRIEF);
const isEngineeringLayer = computed(() => layer.value === CaseLayer.ENGINEERING);
const nextLayer = computed(() => getNextLayer(layers.value, layer.value));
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
useJsonLd(getCasePath(slug.value), (page) =>
  content.value && item.value
    ? buildCaseJsonLd(item.value, content.value.profile, page)
    : undefined,
);
</script>

<style scoped src="./[slug].css" />
