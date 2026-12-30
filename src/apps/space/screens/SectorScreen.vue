<template>
  <div v-if="sector" class="sector-screen">
    <div class="sector-screen__top" data-hud-row>
      <screen-header class="sector-screen__heading" data-scene-hud v-bind="header" />
      <router-link v-slot="{ href, navigate }" custom :to="backTarget">
        <app-button
          class="sector-screen__back"
          data-scene-hud
          :href="href"
          :variant="quiet"
          @click="navigate"
        >
          <span aria-hidden="true">←</span> {{ labels.back }}
        </app-button>
      </router-link>
    </div>
    <scene-backdrop class="sector-screen__scene" :painted="painted">
      <template #anchor="{ anchor }">
        <div class="sector-screen__marker">
          <span :class="getDotClass(anchor.id)" aria-hidden="true" />
          <hud-scene-label
            :class="getLabelClass(anchor.id)"
            v-bind="getSceneLabel(anchor.id)"
            @select="handleSelect(anchor.id)"
          />
        </div>
      </template>
    </scene-backdrop>
    <hud-selected-panel :key="panelKey" :class="panelClass" v-bind="panel.info">
      <router-link v-if="panel.path" v-slot="{ href, navigate }" custom :to="panel.path">
        <app-button :href="href" @click="navigate">
          {{ labels.openMission }} <span aria-hidden="true">→</span>
        </app-button>
      </router-link>
      <app-button v-if="panel.action" :href="panel.action.href">
        {{ panel.action.label }} <span aria-hidden="true">{{ panel.action.icon }}</span>
      </app-button>
      <app-button v-if="panel.play" @click="handlePlay">
        {{ panel.play }} <span aria-hidden="true">▶</span>
      </app-button>
      <app-button
        v-if="panel.professional"
        :href="panel.professional.href"
        :variant="panel.professional.variant"
      >
        {{ panel.professional.label }} <span aria-hidden="true">↗</span>
      </app-button>
    </hud-selected-panel>
    <section
      v-if="hasMarks"
      class="sector-screen__marks"
      data-scene-hud
      aria-labelledby="sector-marks-title"
    >
      <h2 id="sector-marks-title" class="sector-screen__marks-title">{{ labels.marksTitle }}</h2>
      <ul ref="row" class="sector-screen__row">
        <li v-for="chip in chips" :key="chip.id">
          <hud-row-chip v-bind="chip.props" @select="handleSelect(chip.id)" />
        </li>
      </ul>
      <p class="sector-screen__hint">{{ labels.hint }}</p>
    </section>
  </div>
  <not-found-screen v-else />
</template>

<script setup lang="ts">
import { computed, shallowRef, useTemplateRef, watch } from 'vue';

import { AppButton, ButtonVariant } from '@shared/ui';
import { SectorId } from '@modules/content';
import { RenderMode } from '@modules/renderer';
import { findBackdrop, SPACE_BACKDROPS } from '@modules/space-assets';

import { SoundCue, useSoundStore } from '../audio';
import {
  HudRowChip,
  HudSceneLabel,
  HudSelectedPanel,
  SceneBackdrop,
  ScreenHeader,
} from '../components';
import { useEscapeBack, useSpaceContext } from '../composables';
import { findSector, RouteName } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import {
  GALAXY_SYSTEM_QUERY,
  SECTOR_BACKDROPS,
  STATION_PORTRAIT_FRAMING,
  useRenderSettings,
} from '../scene';
import {
  buildBaseView,
  buildSectorPanel,
  useEchoSector,
  useMissionSector,
  useRelaySector,
} from '../sector';
import NotFoundScreen from './NotFoundScreen.vue';
import type { SectorMark } from '../scene';
import type { MarkView, SectorPanelView, SectorView } from '../sector';
import type { SectorScreenProps } from './SectorScreen.types.ts';

/**
 * Обзор сектора — станция крупно (макеты 9.D2.2): нарисованный фон станции и метки по карте
 * точек (свободные точки не видны). Что за метки и что в панели, решает тип сектора (`../sector`):
 * миссии и раздел Professional, каналы RELAY или фрагменты ECHO. Метка или чип ряда выбирают
 * объект, панель справа открывает миссию, раздел или канал; Esc — назад на карту к этой системе.
 * На узком экране кадр держит выбранную метку. Неизвестный сектор — экран «сигнал потерян».
 */
const { id } = defineProps<SectorScreenProps>();

const context = useSpaceContext();
const { content, texts } = context;
/** Esc — назад на карту к этой системе. */
useEscapeBack(() => (sector.value ? backTarget.value : undefined));
const progress = useProgressStore();
const sound = useSoundStore();

const row = useTemplateRef<HTMLElement>('row');

const settings = useRenderSettings();
const isFlat = computed(() => settings.value.mode === RenderMode.FLAT);
const quiet = ButtonVariant.QUIET;
/** Доля кадра, правее которой подпись метки ставится слева от точки. */
const labelFlipU = 0.8;
/** Доля кадра, ниже которой подпись всегда над точкой — иначе её закрывает ряд меток. */
const labelBelowMaxV = 0.7;

const selectedId = shallowRef<string | undefined>();
/** Сколько раз проигран выбранный фрагмент ECHO: новое значение перезапускает проигрывание. */
const playCount = shallowRef(0);

const sector = computed(() => findSector(content, id));

const backdrop = computed(() =>
  sector.value ? findBackdrop(SPACE_BACKDROPS, SECTOR_BACKDROPS[sector.value.id]) : undefined,
);

const relayView = useRelaySector(backdrop);
const echoView = useEchoSector(backdrop);
const missionView = useMissionSector(sector, backdrop);

const sectorView = computed(() => getSectorView(sector.value?.id));

const marks = computed(() => sectorView.value.getMarks());

const markViews = computed(
  () => new Map(marks.value.map((mark) => [mark.id, sectorView.value.buildMarkView(mark)])),
);

const hasMarks = computed(() => marks.value.length > 0);

const header = computed(() => ({
  eyebrow: `${texts.sector.eyebrow} / ${sector.value?.topic ?? ''}`,
  title: sector.value?.name ?? '',
  subtitle: sector.value?.subtitle ?? '',
  lead: sector.value?.summary ?? '',
}));

const labels = computed(() => ({
  back: texts.sector.back,
  openMission: texts.sector.openMission,
  marksTitle: sectorView.value.getMarksTitle(),
  hint: isFlat.value ? texts.sector.hintFlat : texts.sector.hint,
}));

const backTarget = computed(() => ({
  name: RouteName.GALAXY,
  query: sector.value ? { [GALAXY_SYSTEM_QUERY]: sector.value.id } : {},
}));

const painted = computed(() => {
  const focus = findMark(selectedId.value)?.point;
  return {
    backdrop: backdrop.value?.id ?? '',
    quality: settings.value.quality,
    anchors: marks.value.flatMap((mark) =>
      mark.point ? [{ id: mark.id, point: mark.point }] : [],
    ),
    anchorsLabel: `${texts.sector.sceneLabel} ${sector.value?.name ?? ''}`,
    portraitFraming: STATION_PORTRAIT_FRAMING,
    ...(focus === undefined ? {} : { focus }),
  };
});

const panel = computed(() => buildPanel());

/** Панель пересоздаётся при выборе и проигрывании — так перезапускается проигрывание текста. */
const panelKey = computed(() => `${selectedId.value ?? ''}:${playCount.value}`);

const panelClass = computed(() => ({
  'sector-screen__panel': true,
  'sector-screen__panel--playing': playCount.value > 0,
  'sector-screen__panel--mission': Boolean(panel.value.path),
}));

const chips = computed(() =>
  marks.value.map((mark) => {
    const view = getMarkView(mark.id);
    return {
      id: mark.id,
      props: { label: view.chip, selected: mark.id === selectedId.value, visited: view.visited },
    };
  }),
);

function getSectorView(sectorId: string | undefined): SectorView {
  if (sectorId === SectorId.RELAY) {
    return relayView;
  }
  if (sectorId === SectorId.ECHO) {
    return echoView;
  }
  return missionView;
}

function findMark(markId: string | undefined): SectorMark | undefined {
  return marks.value.find((mark) => mark.id === markId);
}

function getMarkView(markId: string): MarkView {
  return markViews.value.get(markId) ?? buildBaseView(markId, markId, '');
}

function buildPanel(): SectorPanelView {
  const current = sector.value;
  if (!current) {
    return { info: { eyebrow: '', title: '', lead: '' } };
  }
  return (
    sectorView.value.buildPanel(current, findMark(selectedId.value)) ??
    buildSectorPanel(context, current)
  );
}

function getSceneLabel(markId: string): {
  title: string;
  subtitle: string;
  selected: boolean;
  signal: boolean;
} {
  const view = getMarkView(markId);
  return {
    title: view.title,
    subtitle: view.subtitle,
    selected: markId === selectedId.value,
    signal: view.signal,
  };
}

/**
 * Подписи соседних меток — по очереди над и под точкой (как стапели FORGE в макете), у правого
 * края кадра — влево от точки, чтобы не уходить за край и под панель; у нижнего края — только
 * над точкой, чтобы не уходить под ряд меток.
 */
function getLabelClass(markId: string): Record<string, boolean> {
  const index = marks.value.findIndex((mark) => mark.id === markId);
  const u = marks.value[index]?.point?.u ?? 0;
  const v = marks.value[index]?.point?.v ?? 0;
  return {
    'sector-screen__label': true,
    'sector-screen__label--below': index % 2 === 1 && v < labelBelowMaxV,
    'sector-screen__label--start': u > labelFlipU,
  };
}

/** Точка метки; маяк ECHO — живой объект с расходящимися кольцами (в 2D — без них). */
function getDotClass(markId: string): Record<string, boolean> {
  const view = getMarkView(markId);
  return {
    'sector-screen__dot': true,
    'sector-screen__dot--selected': markId === selectedId.value,
    'sector-screen__dot--signal': view.signal,
    'sector-screen__dot--beacon': view.beacon && !isFlat.value,
  };
}

function handleSelect(markId: string): void {
  if (markId === selectedId.value) {
    return;
  }
  selectedId.value = markId;
  playCount.value = 0;
  sound.play(SoundCue.SELECT);
}

/** Проиграть принятый фрагмент ещё раз: сигнал фрагмента и текст панели заново. */
function handlePlay(): void {
  playCount.value += 1;
  sound.play(SoundCue.ECHO_FRAGMENT);
}

/**
 * Визит засчитывается один раз на сектор. Выбрана метка входа типа сектора (на ECHO — последний
 * принятый фрагмент), иначе первая. Неизвестный ID не считается.
 */
function handleSectorOpen(sectorId: string | undefined): void {
  selectedId.value = sectorView.value.getInitialMarkId?.() ?? marks.value[0]?.id;
  playCount.value = 0;
  if (sectorId !== undefined) {
    progress.recordEvent(ProgressEventType.SECTOR_VISIT, sectorId);
  }
}

/** Чип выбранной метки — в середину ряда: на телефоне ряд длиннее экрана, и чип оставался за краем. */
function scrollToSelectedChip(): void {
  const chip = row.value?.querySelector('[aria-pressed="true"]')?.getBoundingClientRect();
  if (!row.value || !chip) {
    return;
  }
  const { left, width } = row.value.getBoundingClientRect();
  row.value.scrollLeft += chip.left + chip.width / 2 - left - width / 2;
}

watch(() => sector.value?.id, handleSectorOpen, { immediate: true });
watch([row, selectedId], scrollToSelectedChip, { flush: 'post' });
</script>

<style scoped src="./SectorScreen.css" />
