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
      </div>
      <ul v-if="hasExperiments" class="station-bay__grid">
        <li v-for="card in cards" :key="card.id" class="station-bay__card">
          <p class="station-bay__card-head">
            <span class="station-bay__card-id">{{ card.id }}</span>
            <span class="station-bay__card-tag">{{ labels.sandboxTag }}</span>
          </p>
          <h3 class="station-bay__card-title">{{ card.title }}</h3>
          <p class="station-bay__card-summary">{{ card.summary }}</p>
          <router-link class="station-bay__card-link" :to="card.path">
            {{ labels.openExperiment }} <span aria-hidden="true">→</span>
          </router-link>
          <span class="station-bay__card-play" aria-hidden="true">▶</span>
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
import { computed } from 'vue';

import { AppButton, ButtonVariant } from '@shared/ui';
import { LabTrack } from '@modules/content';
import { RenderMode } from '@modules/renderer';
import { findBackdrop, SPACE_BACKDROPS } from '@modules/space-assets';

import { SceneBackdrop, ScreenHeader } from '../components';
import { useSpaceContext, useSpaceNav } from '../composables';
import { getBayPath, getLabPath, getPlayableLabs, getPluralForm, RouteName } from '../model';
import { SECTOR_BACKDROPS, STATION_PATH, STATION_SECTOR_ID, useRenderSettings } from '../scene';
import type { BayCardView, StationBayScreenProps } from './StationBayScreen.types.ts';

/**
 * Отсек станции (макеты 55:1219 / 55:1446 / 55:1772 / 55:1654): станция в расфокусе фоном,
 * стеклянная панель «Эксперименты отсека · N песочниц» и сетка карточек; каждая ведёт на экран
 * эксперимента. Запланированные эксперименты не показываются (`getPlayableLabs`). Пустой отсек предлагает соседний, где песочницы уже есть. На мобильном — список строками.
 */
const { track } = defineProps<StationBayScreenProps>();

const { content, texts, locale } = useSpaceContext();
const { professionalHref } = useSpaceNav();

const settings = useRenderSettings();
const isFlat = computed(() => settings.value.mode === RenderMode.FLAT);
const quiet = ButtonVariant.QUIET;
const stationPath = STATION_PATH;

const backdrop = findBackdrop(SPACE_BACKDROPS, SECTOR_BACKDROPS[STATION_SECTOR_ID]);

const painted = computed(() => ({
  backdrop: backdrop?.id ?? '',
  quality: settings.value.quality,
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
  openExperiment: texts.station.openExperiment,
  sandboxTag: texts.station.sandboxTag,
  empty: texts.station.empty,
  toProfessional: texts.station.toProfessional,
}));

const cards = computed(() => buildCards(track));

const hasExperiments = computed(() => cards.value.length > 0);

/** «6 песочниц»; у пустого отсека — «0 песочниц». */
const countLabel = computed(() => getSandboxCount(cards.value.length));

/** Соседний отсек для пустого: «там 6 песочниц уже работают» и кнопка перехода. */
const emptyHint = computed(() => {
  const other = track === LabTrack.CREATIVE ? LabTrack.ENGINEERING : LabTrack.CREATIVE;
  const count = buildCards(other).length;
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
  isFlat.value
    ? `${texts.station.sandboxNote} · ${texts.station.flatNote}`
    : texts.station.sandboxNote,
);

function buildCards(bayTrack: LabTrack): BayCardView[] {
  return getPlayableLabs(content, bayTrack).map(({ id, title, summary }) => ({
    id,
    title,
    summary,
    path: getLabPath(id),
  }));
}

function getSandboxCount(count: number): string {
  return `${count} ${getPluralForm(locale, count, texts.station.sandboxCount)}`;
}
</script>

<style scoped src="./StationBayScreen.css" />
