<template>
  <div class="station-screen">
    <screen-header class="station-screen__heading" v-bind="header" />
    <scene-backdrop class="station-screen__scene" :painted="painted">
      <template #anchor="{ anchor }">
        <div class="station-screen__marker">
          <span :class="getDotClass(anchor.id)" aria-hidden="true" />
          <hud-scene-label
            :class="getLabelClass(anchor.id)"
            v-bind="getSceneLabel(anchor.id)"
            @select="handleSelect(anchor.id)"
          />
        </div>
      </template>
      <template #overlay="{ project }">
        <span
          v-for="spot in lightSpots"
          :key="spot.id"
          :class="getLightClass(spot)"
          :style="getLightStyle(spot, project)"
          aria-hidden="true"
        />
      </template>
    </scene-backdrop>
    <hud-selected-panel class="station-screen__panel" v-bind="panel.info">
      <ul v-if="panel.hasExperiments" class="station-screen__experiments">
        <li v-for="item in panel.experiments" :key="item.id" class="station-screen__experiment">
          <span class="station-screen__experiment-id">{{ item.id }}</span>
          <span class="station-screen__experiment-title">{{ item.title }}</span>
          <span :class="getTagClass(item)">{{ item.tag }}</span>
        </li>
      </ul>
      <p class="station-screen__summary">{{ panel.summary }}</p>
      <router-link v-slot="{ href, navigate }" custom :to="panel.path">
        <app-button :href="href" @click="navigate">
          {{ labels.openBay }} <span aria-hidden="true">→</span>
        </app-button>
      </router-link>
      <app-button :href="professionalHref" :variant="quiet">
        {{ labels.toProfessional }} <span aria-hidden="true">↗</span>
      </app-button>
    </hud-selected-panel>
    <section class="station-screen__marks" aria-labelledby="station-marks-title">
      <h2 id="station-marks-title" class="station-screen__marks-title">{{ labels.marksTitle }}</h2>
      <ul class="station-screen__row">
        <li v-for="chip in chips" :key="chip.id">
          <hud-row-chip v-bind="chip.props" @select="handleSelect(chip.id)" />
        </li>
      </ul>
      <p class="station-screen__hint">{{ labels.hint }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import { useRouter } from 'vue-router';

import { AppButton, ButtonVariant } from '@shared/ui';
import { LabTrack } from '@modules/content';
import { RenderMode } from '@modules/renderer';
import { BackdropSlot, findBackdrop, SPACE_BACKDROPS } from '@modules/renderer-three';

import { SoundCue, useSoundStore } from '../audio';
import {
  HudRowChip,
  HudSceneLabel,
  HudSelectedPanel,
  SceneBackdrop,
  ScreenHeader,
} from '../components';
import { useEscapeBack, useSpaceContext, useSpaceNav } from '../composables';
import { useShipCosmetics } from '../cosmetics';
import { findLabDemo, getBayPath, getPluralForm, RouteName } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import {
  buildSlotMarks,
  buildStationLightSpots,
  GALAXY_SYSTEM_QUERY,
  getRenderSettings,
  SECTOR_BACKDROPS,
  STATION_PORTRAIT_FRAMING,
  STATION_SECTOR_ID,
  useRenderPreferenceStore,
} from '../scene';
import type { ProjectPoint } from '../components';
import type { StationLightSpot } from '../scene';
import type { BayExperimentView, BayView } from './StationScreen.types.ts';

type BayRouteName = typeof RouteName.STATION_ENGINEERING | typeof RouteName.STATION_CREATIVE;

/**
 * Исследовательская станция ASTERION (макеты 1:57–1:59): нарисованная станция, метки отсеков на
 * куполах, панель выбранного отсека — первые эксперименты с пометкой «песочница» / «план» и
 * сколько песочниц опубликовано, ряд отсеков внизу. Метка или чип выбирают отсек, повторный
 * выбор (Enter на выбранном) открывает его. На свободных точках станции горят огни наград.
 */
const { content, texts, locale } = useSpaceContext();
const { professionalHref } = useSpaceNav();
const { stationLights } = useShipCosmetics();
const router = useRouter();
const sound = useSoundStore();
/** Esc — на карту галактики к станции. */
useEscapeBack(() => ({
  name: RouteName.GALAXY,
  query: { [GALAXY_SYSTEM_QUERY]: STATION_SECTOR_ID },
}));

const settings = getRenderSettings(useRenderPreferenceStore().preference);
const isFlat = settings.mode === RenderMode.FLAT;
const quiet = ButtonVariant.QUIET;
/** Сколько экспериментов отсека показывает панель (макет 1:57). */
const panelExperiments = 3;
/** Доля кадра, правее которой подпись метки ставится слева от точки — не под панель. */
const labelFlipU = 0.55;

const selectedId = shallowRef<string>(LabTrack.ENGINEERING);

// Сектор ASTERION открывается этим экраном: визит станции засчитывается как визит сектора.
useProgressStore().recordEvent(ProgressEventType.SECTOR_VISIT, STATION_SECTOR_ID);

const backdrop = findBackdrop(SPACE_BACKDROPS, SECTOR_BACKDROPS[STATION_SECTOR_ID]);

const bays = computed(() => [
  buildBay(LabTrack.ENGINEERING, RouteName.STATION_ENGINEERING),
  buildBay(LabTrack.CREATIVE, RouteName.STATION_CREATIVE),
]);

const marks = computed(() =>
  buildSlotMarks(
    bays.value.map((bay) => bay.id),
    BackdropSlot.BAY,
    backdrop,
  ),
);

const lightSpots = computed(() =>
  buildStationLightSpots(stationLights.value, marks.value.length, backdrop),
);

const selectedBay = computed(
  () => bays.value.find((bay) => bay.id === selectedId.value) ?? bays.value[0],
);

const header = computed(() => texts.planned.station);

const labels = computed(() => ({
  openBay: texts.station.openBay,
  toProfessional: texts.station.toProfessional,
  marksTitle: texts.station.marksTitle,
  hint: isFlat ? texts.station.hintFlat : texts.station.hint,
}));

const painted = computed(() => {
  const focus = marks.value.find((mark) => mark.id === selectedId.value)?.point;
  return {
    backdrop: backdrop?.id ?? '',
    quality: settings.quality,
    anchors: marks.value.flatMap((mark) =>
      mark.point ? [{ id: mark.id, point: mark.point }] : [],
    ),
    anchorsLabel: texts.station.baysTitle,
    portraitFraming: STATION_PORTRAIT_FRAMING,
    ...(focus === undefined ? {} : { focus }),
  };
});

const panel = computed(() => {
  const bay = selectedBay.value;
  const total = bay?.experiments.length ?? 0;
  const experiments = bay?.experiments.slice(0, panelExperiments) ?? [];
  return {
    info: {
      eyebrow: texts.station.bayEyebrow,
      title: bay?.title ?? '',
      lead: bay?.lead ?? '',
      status: getCountLabel(total),
    },
    experiments,
    hasExperiments: experiments.length > 0,
    summary: bay ? getSummary(bay) : '',
    path: bay?.path ?? getBayPath(LabTrack.ENGINEERING),
  };
});

const chips = computed(() =>
  bays.value.map((bay) => {
    const total = bay.experiments.length;
    const count = total > 0 ? String(total) : texts.station.plannedTag;
    return {
      id: bay.id,
      props: {
        label: `${bay.title} · ${count}`,
        selected: bay.id === selectedId.value,
        visited: total > 0,
      },
    };
  }),
);

function buildBay(track: LabTrack, name: BayRouteName): BayView {
  const { title, lead } = texts.planned[name];
  const experiments = content.labs
    .filter((lab) => lab.track === track)
    .map((lab) => {
      const hasDemo = findLabDemo(lab.id) !== undefined;
      const tag = hasDemo ? texts.station.sandboxTag : texts.station.plannedTag;
      return { id: lab.id, title: lab.title, tag, hasDemo };
    });
  return {
    id: track,
    path: getBayPath(track),
    code: texts.station.bayCodes[track],
    title,
    lead,
    experiments,
    sandboxes: experiments.filter((item) => item.hasDemo).length,
  };
}

/** «12 экспериментов»; у пустого отсека — «план». */
function getCountLabel(total: number): string {
  if (total === 0) {
    return texts.station.plannedTag;
  }
  return `${total} ${getPluralForm(locale, total, texts.station.experimentCount)}`;
}

/** «6 песочниц из 12 · остальные запланированы»; у пустого отсека — что всё запланировано. */
function getSummary(bay: BayView): string {
  const total = bay.experiments.length;
  if (total === 0) {
    return texts.station.empty;
  }
  const { sandboxCount, of, restPlanned } = texts.station;
  const count = `${bay.sandboxes} ${getPluralForm(locale, bay.sandboxes, sandboxCount)} ${of} ${total}`;
  return bay.sandboxes < total ? `${count} · ${restPlanned}` : count;
}

function getSceneLabel(bayId: string): { title: string; subtitle: string; selected: boolean } {
  const bay = bays.value.find((item) => item.id === bayId);
  return {
    title: bay?.code ?? bayId,
    subtitle: bay?.title ?? '',
    selected: bayId === selectedId.value,
  };
}

function getDotClass(bayId: string): Record<string, boolean> {
  return {
    'station-screen__dot': true,
    'station-screen__dot--selected': bayId === selectedId.value,
  };
}

function getLabelClass(bayId: string): Record<string, boolean> {
  const u = marks.value.find((mark) => mark.id === bayId)?.point?.u ?? 0;
  return { 'station-screen__label': true, 'station-screen__label--start': u > labelFlipU };
}

function getTagClass(item: BayExperimentView): Record<string, boolean> {
  return {
    'station-screen__experiment-tag': true,
    'station-screen__experiment-tag--sandbox': item.hasDemo,
  };
}

function getLightClass(spot: StationLightSpot): Record<string, boolean> {
  return {
    'station-screen__light': true,
    'station-screen__light--beacon': spot.beacon,
    'station-screen__light--still': isFlat,
  };
}

/** Огонь — в точке кадра, в своём цвете; пока кадр не размечен, огонь скрыт. */
function getLightStyle(spot: StationLightSpot, project: ProjectPoint): Record<string, string> {
  const at = project(spot.point);
  if (!at) {
    return { display: 'none' };
  }
  return { left: `${at.x}px`, top: `${at.y}px`, '--station-light': spot.color };
}

/** Выбор отсека; повторный выбор того же (клик или Enter на выбранной метке) открывает его. */
function handleSelect(bayId: string): void {
  if (bayId === selectedId.value) {
    void router.push(panel.value.path);
    return;
  }
  selectedId.value = bayId;
  sound.play(SoundCue.SELECT);
}
</script>

<style scoped src="./StationScreen.css" />
