<template>
  <div v-if="sector" class="sector-screen">
    <div class="sector-screen__top">
      <screen-header class="sector-screen__heading" v-bind="header" />
      <router-link v-slot="{ href, navigate }" custom :to="backTarget">
        <app-button class="sector-screen__back" :href="href" :variant="quiet" @click="navigate">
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
    <echo-signal v-if="isEcho" class="sector-screen__echo" />
    <hud-selected-panel class="sector-screen__panel" v-bind="panel.info">
      <router-link v-if="panel.path" v-slot="{ href, navigate }" custom :to="panel.path">
        <app-button :href="href" @click="navigate">
          {{ labels.openMission }} <span aria-hidden="true">→</span>
        </app-button>
      </router-link>
      <app-button
        v-if="panel.professional"
        :href="panel.professional.href"
        :variant="panel.professional.variant"
      >
        {{ panel.professional.label }} <span aria-hidden="true">↗</span>
      </app-button>
    </hud-selected-panel>
    <section v-if="hasMarks" class="sector-screen__marks" aria-labelledby="sector-marks-title">
      <h2 id="sector-marks-title" class="sector-screen__marks-title">{{ labels.marksTitle }}</h2>
      <ul class="sector-screen__row">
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
import { computed, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue';
import { useRouter } from 'vue-router';

import { AppButton, ButtonVariant } from '@shared/ui';
import { SectorId } from '@modules/content';
import { RenderMode } from '@modules/renderer';
import { BackdropSlot, findBackdrop, SPACE_BACKDROPS } from '@modules/renderer-three';
import type { CaseStudy, Sector } from '@modules/content';

import { SoundCue, useSoundStore } from '../audio';
import {
  EchoSignal,
  HudRowChip,
  HudSceneLabel,
  HudSelectedPanel,
  SceneBackdrop,
  ScreenHeader,
} from '../components';
import { useSpaceContext } from '../composables';
import { buildProfessionalUrl, findSector, getProfessionalPath, RouteName } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import {
  buildSectorMarks,
  GALAXY_SYSTEM_QUERY,
  getRenderSettings,
  SECTOR_BACKDROPS,
  STATION_PORTRAIT_FRAMING,
  useRenderPreferenceStore,
} from '../scene';
import NotFoundScreen from './NotFoundScreen.vue';
import type { SectorMark } from '../scene';
import type { SectorPanelView, SectorScreenProps } from './SectorScreen.types.ts';

/**
 * Обзор сектора — станция крупно (макеты 9.D2.2): нарисованный фон станции, миссии кейсов —
 * метками по карте точек в порядке кейсов, раздел Professional — меткой на своей точке (HELIX,
 * CHRONOS, NEXUS); свободные точки не видны. Метка или чип ряда выбирают объект, панель справа
 * открывает миссию или раздел; Esc — назад на карту к этой системе. На узком экране кадр держит
 * выбранную метку. Станция без меток (RELAY, ECHO — до 9.R5) показывает в панели сам сектор.
 * Неизвестный сектор — экран «сигнал потерян».
 */
const { id } = defineProps<SectorScreenProps>();

const { content, texts, locale, professionalUrl } = useSpaceContext();
const router = useRouter();
const progress = useProgressStore();
const sound = useSoundStore();

const settings = getRenderSettings(useRenderPreferenceStore().preference);
const isFlat = settings.mode === RenderMode.FLAT;
const quiet = ButtonVariant.QUIET;
/** Доля кадра, правее которой подпись метки ставится слева от точки. */
const labelFlipU = 0.8;

const selectedId = shallowRef<string | undefined>();

const sector = computed(() => findSector(content, id));

const missions = computed(() =>
  content.caseStudies.filter((item) => item.explore.sectorId === sector.value?.id),
);

const backdrop = computed(() =>
  sector.value ? findBackdrop(SPACE_BACKDROPS, SECTOR_BACKDROPS[sector.value.id]) : undefined,
);

const marks = computed(() =>
  buildSectorMarks(
    missions.value.map((item) => item.id),
    sector.value?.professionalSection,
    backdrop.value,
  ),
);

const hasMarks = computed(() => marks.value.length > 0);

const isEcho = computed(() => sector.value?.id === SectorId.ECHO);

const header = computed(() => ({
  eyebrow: `${texts.sector.eyebrow} / ${sector.value?.topic ?? ''}`,
  title: sector.value?.name ?? '',
  lead: sector.value?.summary ?? '',
}));

const labels = computed(() => ({
  back: texts.sector.back,
  openMission: texts.sector.openMission,
  marksTitle: `${texts.sector.marksTitle} · ${missions.value.length}`,
  hint: isFlat ? texts.sector.hintFlat : texts.sector.hint,
}));

const backTarget = computed(() => ({
  name: RouteName.GALAXY,
  query: sector.value ? { [GALAXY_SYSTEM_QUERY]: sector.value.id } : {},
}));

const painted = computed(() => {
  const focus = findMark(selectedId.value)?.point;
  return {
    backdrop: backdrop.value?.id ?? '',
    quality: settings.quality,
    anchors: marks.value.flatMap((mark) =>
      mark.point ? [{ id: mark.id, point: mark.point }] : [],
    ),
    anchorsLabel: `${texts.sector.sceneLabel} ${sector.value?.name ?? ''}`,
    portraitFraming: STATION_PORTRAIT_FRAMING,
    ...(focus === undefined ? {} : { focus }),
  };
});

const panel = computed(() => buildPanel());

const chips = computed(() =>
  marks.value.map((mark) => ({
    id: mark.id,
    props: {
      label: getMarkTitle(mark),
      selected: mark.id === selectedId.value,
      visited: mark.slot === BackdropSlot.SECTION || checkPassed(mark.id),
    },
  })),
);

function findMark(markId: string | undefined): SectorMark | undefined {
  return marks.value.find((mark) => mark.id === markId);
}

function findMission(missionId: string): CaseStudy | undefined {
  return missions.value.find((item) => item.id === missionId);
}

function checkPassed(missionId: string): boolean {
  return progress.checkRecorded(ProgressEventType.CASE_INSPECTED, missionId);
}

function getSectionTexts(section: string): { title: string; lead: string } | undefined {
  const sections: Readonly<Record<string, { title: string; lead: string } | undefined>> =
    texts.sector.sections;
  return sections[section];
}

/** Название метки: ID кейса у миссии, название раздела у раздела. */
function getMarkTitle(mark: SectorMark): string {
  return mark.slot === BackdropSlot.SECTION
    ? (getSectionTexts(mark.id)?.title ?? mark.id)
    : mark.id;
}

function getSectorHref(current: Sector): string {
  const path = getProfessionalPath({ name: RouteName.SECTOR, id: current.id }, content);
  return buildProfessionalUrl(professionalUrl, locale, path);
}

function buildPanel(): SectorPanelView {
  const current = sector.value;
  const mark = findMark(selectedId.value);
  if (!current) {
    return { info: { eyebrow: '', title: '', lead: '' } };
  }
  const mission = mark && findMission(mark.id);
  if (mission) {
    return buildMissionPanel(mission);
  }
  if (mark?.slot === BackdropSlot.SECTION) {
    return {
      info: {
        eyebrow: `${texts.professional} / ${current.topic}`,
        title: getMarkTitle(mark),
        lead: getSectionTexts(mark.id)?.lead ?? current.summary,
      },
      professional: {
        href: getSectorHref(current),
        label: texts.sector.toProfessional,
        variant: ButtonVariant.PRIMARY,
      },
    };
  }
  return buildSectorPanel(current);
}

function buildMissionPanel(mission: CaseStudy): SectorPanelView {
  const path = getProfessionalPath({ name: RouteName.MISSION, id: mission.id }, content);
  return {
    info: {
      eyebrow: `${texts.sector.missionEyebrow} / ${mission.label}`,
      title: mission.id,
      lead: mission.summary,
      status: checkPassed(mission.id) ? texts.sector.statusPassed : texts.sector.statusNew,
    },
    path: `/mission/${mission.id}`,
    professional: {
      href: buildProfessionalUrl(professionalUrl, locale, path),
      label: texts.mission.toProfessional,
      variant: ButtonVariant.QUIET,
    },
  };
}

/** Станция без меток: панель о самом секторе; игровой сектор — без ссылки в Professional. */
function buildSectorPanel(current: Sector): SectorPanelView {
  const isGameOnly = current.professionalSection === undefined;
  return {
    info: {
      eyebrow: `${texts.galaxy.sectorEyebrow} / ${current.topic}`,
      title: current.name,
      lead: isGameOnly ? texts.sector.gameOnly : current.summary,
    },
    ...(isGameOnly
      ? {}
      : {
          professional: {
            href: getSectorHref(current),
            label: texts.sector.toProfessional,
            variant: ButtonVariant.PRIMARY,
          },
        }),
  };
}

function getSceneLabel(markId: string): { title: string; subtitle: string; selected: boolean } {
  const mark = findMark(markId);
  const isSection = mark?.slot === BackdropSlot.SECTION;
  return {
    title: mark ? getMarkTitle(mark) : markId,
    subtitle: isSection ? texts.sector.sectionSubtitle : (findMission(markId)?.label ?? ''),
    selected: markId === selectedId.value,
  };
}

/**
 * Подписи соседних меток — по очереди над и под точкой (как стапели FORGE в макете), у правого
 * края кадра — влево от точки, чтобы не уходить за край и под панель.
 */
function getLabelClass(markId: string): Record<string, boolean> {
  const index = marks.value.findIndex((mark) => mark.id === markId);
  const u = marks.value[index]?.point?.u ?? 0;
  return {
    'sector-screen__label': true,
    'sector-screen__label--below': index % 2 === 1,
    'sector-screen__label--start': u > labelFlipU,
  };
}

function getDotClass(markId: string): Record<string, boolean> {
  return {
    'sector-screen__dot': true,
    'sector-screen__dot--selected': markId === selectedId.value,
  };
}

function handleSelect(markId: string): void {
  if (markId === selectedId.value) {
    return;
  }
  selectedId.value = markId;
  sound.play(SoundCue.SELECT);
}

/** Esc — назад на карту к этой системе; если клавишу уже обработали (диалог) — не трогаем. */
function handleKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || event.defaultPrevented || !sector.value) {
    return;
  }
  void router.push(backTarget.value);
}

/** Визит засчитывается один раз на сектор; выбрана первая метка. Неизвестный ID не считается. */
function handleSectorOpen(sectorId: string | undefined): void {
  selectedId.value = marks.value[0]?.id;
  if (sectorId !== undefined) {
    progress.recordEvent(ProgressEventType.SECTOR_VISIT, sectorId);
  }
}

watch(() => sector.value?.id, handleSectorOpen, { immediate: true });

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped src="./SectorScreen.css" />
