<template>
  <div class="station-bay">
    <screen-header class="station-bay__heading" v-bind="header" />
    <router-link class="station-bay__back" :to="stationPath">
      <span aria-hidden="true">←</span> {{ labels.toStation }}
    </router-link>
    <section class="station-bay__panel" aria-labelledby="station-bay-title">
      <div class="station-bay__bar">
        <h2 id="station-bay-title" class="station-bay__title">
          {{ labels.experimentsTitle }}
          <span class="station-bay__count">{{ countLabel }}</span>
        </h2>
        <div
          v-if="hasExperiments"
          class="station-bay__filters"
          role="group"
          :aria-label="labels.filterLabel"
        >
          <button
            v-for="filter in filters"
            :key="filter.id"
            :class="getFilterClass(filter)"
            type="button"
            :aria-pressed="filter.pressed"
            @click="handleFilter(filter.id)"
          >
            <span class="station-bay__filter-full">{{ filter.label }}</span>
            <span class="station-bay__filter-short">{{ filter.shortLabel }}</span>
            · {{ filter.count }}
          </button>
        </div>
      </div>
      <ul v-if="hasExperiments" class="station-bay__grid">
        <li v-for="card in cards" :key="card.id" :class="getCardClass(card)">
          <p class="station-bay__card-head">
            <span class="station-bay__card-id">{{ card.id }}</span>
            <span class="station-bay__card-tag">{{ card.tag }}</span>
          </p>
          <h3 class="station-bay__card-title">{{ card.title }}</h3>
          <p class="station-bay__card-summary">{{ card.summary }}</p>
          <router-link v-if="card.hasDemo" class="station-bay__card-link" :to="card.path">
            {{ labels.openExperiment }} <span aria-hidden="true">→</span>
          </router-link>
          <p v-else class="station-bay__card-planned">{{ labels.plannedExperiment }}</p>
          <span v-if="card.hasDemo" class="station-bay__card-play" aria-hidden="true">▶</span>
        </li>
      </ul>
      <div v-else class="station-bay__empty">
        <span class="station-bay__empty-glyph" aria-hidden="true">◇</span>
        <p class="station-bay__empty-text">{{ labels.empty }}</p>
        <template v-if="emptyHint.isShown">
          <p class="station-bay__empty-hint">{{ emptyHint.text }}</p>
          <router-link v-slot="{ href, navigate }" custom :to="emptyHint.path">
            <app-button :href="href" @click="navigate">
              {{ emptyHint.action }} <span aria-hidden="true">→</span>
            </app-button>
          </router-link>
        </template>
      </div>
      <footer class="station-bay__footer">
        <p class="station-bay__note">{{ noteLabel }}</p>
        <app-button :href="professionalHref" :variant="quiet">
          {{ labels.toProfessional }} <span aria-hidden="true">↗</span>
        </app-button>
      </footer>
    </section>
    <scene-backdrop class="station-bay__scene" :painted="painted" />
  </div>
</template>

<script setup lang="ts">
import { computed, shallowRef } from 'vue';

import { AppButton, ButtonVariant } from '@shared/ui';
import { LabTrack } from '@modules/content';
import { RenderMode } from '@modules/renderer';
import { findBackdrop, SPACE_BACKDROPS } from '@modules/renderer-three';

import { SceneBackdrop, ScreenHeader } from '../components';
import { useSpaceContext, useSpaceNav } from '../composables';
import { BayFilter, findLabDemo, getBayPath, getLabPath, getPluralForm, RouteName } from '../model';
import {
  getRenderSettings,
  SECTOR_BACKDROPS,
  STATION_PATH,
  STATION_SECTOR_ID,
  useRenderPreferenceStore,
} from '../scene';
import type {
  BayCardView,
  BayFilterView,
  StationBayScreenProps,
} from './StationBayScreen.types.ts';

/**
 * Отсек станции (макеты 55:1219 / 55:1446 / 55:1772 / 55:1654): станция в расфокусе фоном,
 * стеклянная панель «Эксперименты отсека · N песочниц из M», фильтр с числами и сетка карточек;
 * карточка с песочницей ведёт на экран эксперимента, остальные помечены как запланированные.
 * Пустой отсек предлагает соседний, где песочницы уже есть. На мобильном — список строками.
 */
const { track } = defineProps<StationBayScreenProps>();

const { content, texts, locale } = useSpaceContext();
const { professionalHref } = useSpaceNav();

const settings = getRenderSettings(useRenderPreferenceStore().preference);
const isFlat = settings.mode === RenderMode.FLAT;
const quiet = ButtonVariant.QUIET;
const stationPath = STATION_PATH;
const filterOrder = [BayFilter.ALL, BayFilter.SANDBOX, BayFilter.PLANNED];

const selectedFilter = shallowRef<BayFilter>(BayFilter.ALL);

const backdrop = findBackdrop(SPACE_BACKDROPS, SECTOR_BACKDROPS[STATION_SECTOR_ID]);

const painted = computed(() => ({
  backdrop: backdrop?.id ?? '',
  quality: settings.quality,
  blurred: true,
}));

const header = computed(() =>
  track === LabTrack.CREATIVE
    ? texts.planned[RouteName.STATION_CREATIVE]
    : texts.planned[RouteName.STATION_ENGINEERING],
);

const labels = computed(() => ({
  toStation: texts.station.toStation,
  experimentsTitle: texts.station.experimentsTitle,
  filterLabel: texts.station.filters.label,
  openExperiment: texts.station.openExperiment,
  plannedExperiment: texts.station.plannedExperiment,
  empty: texts.station.empty,
  toProfessional: texts.station.toProfessional,
}));

const experiments = computed(() => buildCards(track));

const hasExperiments = computed(() => experiments.value.length > 0);

const sandboxes = computed(() => experiments.value.filter((card) => card.hasDemo).length);

/** «6 песочниц из 12»; у пустого отсека — «0 песочниц». */
const countLabel = computed(() => {
  const total = experiments.value.length;
  const count = getSandboxCount(sandboxes.value);
  return total > 0 ? `${count} ${texts.station.of} ${total}` : count;
});

const filters = computed<BayFilterView[]>(() =>
  filterOrder.map((id) => ({
    id,
    label: texts.station.filters.full[id],
    shortLabel: texts.station.filters.short[id],
    count: experiments.value.filter((card) => checkFilter(card, id)).length,
    pressed: id === selectedFilter.value,
  })),
);

const cards = computed(() =>
  experiments.value.filter((card) => checkFilter(card, selectedFilter.value)),
);

/** Соседний отсек для пустого: «там 6 песочниц уже работают» и кнопка перехода. */
const emptyHint = computed(() => {
  const other = track === LabTrack.CREATIVE ? LabTrack.ENGINEERING : LabTrack.CREATIVE;
  const count = buildCards(other).filter((card) => card.hasDemo).length;
  const { before, after } = texts.station.emptyHint;
  const name =
    other === LabTrack.CREATIVE ? RouteName.STATION_CREATIVE : RouteName.STATION_ENGINEERING;
  return {
    isShown: count > 0,
    text: `${before} ${getSandboxCount(count)} ${after}`,
    action: texts.planned[name].title,
    path: getBayPath(other),
  };
});

const noteLabel = computed(() =>
  isFlat ? `${texts.station.sandboxNote} · ${texts.station.flatNote}` : texts.station.sandboxNote,
);

function buildCards(bayTrack: LabTrack): BayCardView[] {
  return content.labs
    .filter((lab) => lab.track === bayTrack)
    .map(({ id, title, summary }) => {
      const hasDemo = findLabDemo(id) !== undefined;
      return {
        id,
        title,
        summary,
        path: getLabPath(id),
        hasDemo,
        tag: hasDemo ? texts.station.sandboxTag : texts.station.plannedTag,
      };
    });
}

function getSandboxCount(count: number): string {
  return `${count} ${getPluralForm(locale, count, texts.station.sandboxCount)}`;
}

function checkFilter(card: BayCardView, filter: BayFilter): boolean {
  if (filter === BayFilter.SANDBOX) {
    return card.hasDemo;
  }
  if (filter === BayFilter.PLANNED) {
    return !card.hasDemo;
  }
  return true;
}

function getFilterClass(filter: BayFilterView): Record<string, boolean> {
  return { 'station-bay__filter': true, 'station-bay__filter--pressed': filter.pressed };
}

function getCardClass(card: BayCardView): Record<string, boolean> {
  return { 'station-bay__card': true, 'station-bay__card--sandbox': card.hasDemo };
}

function handleFilter(filter: BayFilter): void {
  selectedFilter.value = filter;
}
</script>

<style scoped src="./StationBayScreen.css" />
