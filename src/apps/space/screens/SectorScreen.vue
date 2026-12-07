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
import { ProfessionalSection, SectorId } from '@modules/content';
import { RenderMode } from '@modules/renderer';
import { BackdropSlot, findBackdrop, SPACE_BACKDROPS } from '@modules/renderer-three';
import type { CaseStudy, Sector } from '@modules/content';

import { SoundCue, useSoundStore } from '../audio';
import {
  HudRowChip,
  HudSceneLabel,
  HudSelectedPanel,
  SceneBackdrop,
  ScreenHeader,
} from '../components';
import { useSpaceContext } from '../composables';
import {
  ECHO_FRAGMENTS,
  EchoStage,
  getEchoStage,
  getFoundFragments,
  LISTEN_FRAGMENT,
} from '../echo';
import {
  buildProfessionalUrl,
  findSector,
  getProfessionalPath,
  getSectionPath,
  RouteName,
} from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import { checkRelayChannel, findChannelContact, getContactHref, getRelayChannels } from '../relay';
import {
  buildSectorMarks,
  buildSlotMarks,
  GALAXY_SYSTEM_QUERY,
  getRenderSettings,
  SECTOR_BACKDROPS,
  STATION_PORTRAIT_FRAMING,
  useRenderPreferenceStore,
} from '../scene';
import NotFoundScreen from './NotFoundScreen.vue';
import type { EchoFragment } from '../journal';
import type { RelayChannel } from '../relay';
import type { SectorMark } from '../scene';
import type { MarkView, SectorPanelView, SectorScreenProps } from './SectorScreen.types.ts';

/**
 * Обзор сектора — станция крупно (макеты 9.D2.2): нарисованный фон станции и метки по карте
 * точек (свободные точки не видны). Миссии кейсов — в порядке кейсов, раздел Professional — на
 * своей точке (HELIX, CHRONOS, NEXUS); RELAY — опубликованные каналы связи и резюме; ECHO — пять
 * фрагментов сигнала: принятые светятся, остальные — тусклый «шум», фрагмент на маяке пульсирует.
 * Метка или чип ряда выбирают объект, панель справа открывает миссию, раздел или канал; Esc —
 * назад на карту к этой системе. На узком экране кадр держит выбранную метку. Неизвестный
 * сектор — экран «сигнал потерян».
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
/** Доля кадра, ниже которой подпись всегда над точкой — иначе её закрывает ряд меток. */
const labelBelowMaxV = 0.7;

const selectedId = shallowRef<string | undefined>();
/** Сколько раз проигран выбранный фрагмент ECHO: новое значение перезапускает проигрывание. */
const playCount = shallowRef(0);

const sector = computed(() => findSector(content, id));

const isRelay = computed(() => sector.value?.id === SectorId.RELAY);

const isEcho = computed(() => sector.value?.id === SectorId.ECHO);

const missions = computed(() =>
  content.caseStudies.filter((item) => item.explore.sectorId === sector.value?.id),
);

const channels = computed(() => getRelayChannels(content.profile.contacts));

const found = computed(() =>
  getFoundFragments((fragment) => progress.checkRecorded(ProgressEventType.SECRET_FOUND, fragment)),
);

const echoStage = computed(() => getEchoStage(found.value.length));

const backdrop = computed(() =>
  sector.value ? findBackdrop(SPACE_BACKDROPS, SECTOR_BACKDROPS[sector.value.id]) : undefined,
);

const marks = computed(() => {
  if (isRelay.value) {
    return buildSlotMarks(channels.value, BackdropSlot.CHANNEL, backdrop.value);
  }
  if (isEcho.value) {
    return buildSlotMarks(ECHO_FRAGMENTS, BackdropSlot.FRAGMENT, backdrop.value);
  }
  return buildSectorMarks(
    missions.value.map((item) => item.id),
    sector.value?.professionalSection,
    backdrop.value,
  );
});

const markViews = computed(
  () => new Map(marks.value.map((mark) => [mark.id, buildMarkView(mark)])),
);

const hasMarks = computed(() => marks.value.length > 0);

const header = computed(() => ({
  eyebrow: `${texts.sector.eyebrow} / ${sector.value?.topic ?? ''}`,
  title: sector.value?.name ?? '',
  lead: sector.value?.summary ?? '',
}));

const labels = computed(() => ({
  back: texts.sector.back,
  openMission: texts.sector.openMission,
  marksTitle: getMarksTitle(),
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

/** Панель пересоздаётся при выборе и проигрывании — так перезапускается проигрывание текста. */
const panelKey = computed(() => `${selectedId.value ?? ''}:${playCount.value}`);

const panelClass = computed(() => ({
  'sector-screen__panel': true,
  'sector-screen__panel--playing': playCount.value > 0,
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

function findMark(markId: string | undefined): SectorMark | undefined {
  return marks.value.find((mark) => mark.id === markId);
}

function findMission(missionId: string): CaseStudy | undefined {
  return missions.value.find((item) => item.id === missionId);
}

function findFragment(markId: string | undefined): EchoFragment | undefined {
  return ECHO_FRAGMENTS.find((fragment) => fragment === markId);
}

function checkPassed(missionId: string): boolean {
  return progress.checkRecorded(ProgressEventType.CASE_INSPECTED, missionId);
}

function getSectionTexts(section: string): { title: string; lead: string } | undefined {
  const sections: Readonly<Record<string, { title: string; lead: string } | undefined>> =
    texts.sector.sections;
  return sections[section];
}

function getMarksTitle(): string {
  if (isRelay.value) {
    return `${texts.sector.relay.marksTitle} · ${channels.value.length}`;
  }
  if (isEcho.value) {
    return `${texts.echo.marksTitle} · ${found.value.length} / ${ECHO_FRAGMENTS.length}`;
  }
  return `${texts.sector.marksTitle} · ${missions.value.length}`;
}

function getMarkView(markId: string): MarkView {
  return markViews.value.get(markId) ?? buildBaseView(markId, markId, '');
}

function buildBaseView(title: string, chip: string, subtitle: string): MarkView {
  return { title, subtitle, chip, visited: true, signal: false, beacon: false };
}

/** Подписи метки и чипа ряда, отметка «посещено» и вид метки по типу точки. */
function buildMarkView(mark: SectorMark): MarkView {
  if (mark.slot === BackdropSlot.SECTION) {
    const title = getSectionTexts(mark.id)?.title ?? mark.id;
    return buildBaseView(title, title, texts.sector.sectionSubtitle);
  }
  if (mark.slot === BackdropSlot.CHANNEL && checkRelayChannel(mark.id)) {
    const channel = texts.sector.relay.channels[mark.id];
    return buildBaseView(channel.title, channel.title, channel.subtitle);
  }
  const fragment = findFragment(mark.id);
  if (mark.slot === BackdropSlot.FRAGMENT && fragment) {
    return buildFragmentView(fragment);
  }
  return {
    ...buildBaseView(mark.id, mark.id, findMission(mark.id)?.label ?? ''),
    visited: checkPassed(mark.id),
  };
}

/** Принятый фрагмент — обычная метка, непринятый — тусклый «шум»; последний висит на маяке. */
function buildFragmentView(fragment: EchoFragment): MarkView {
  const number = ECHO_FRAGMENTS.indexOf(fragment) + 1;
  const isFound = found.value.includes(fragment);
  const isBeacon = fragment === LISTEN_FRAGMENT;
  const state = isFound ? texts.echo.received : texts.echo.noiseLabel;
  return {
    title: `${texts.echo.fragment} ${number}`,
    subtitle: isBeacon ? `${state} · ${texts.echo.beacon}` : state,
    chip: `${texts.echo.chip}${number}`,
    visited: isFound,
    signal: !isFound,
    beacon: isBeacon,
  };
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
    return buildSectionPanel(current, mark.id);
  }
  if (mark && checkRelayChannel(mark.id)) {
    return buildChannelPanel(current, mark.id);
  }
  const fragment = findFragment(mark?.id);
  if (fragment) {
    return buildFragmentPanel(fragment);
  }
  return buildSectorPanel(current);
}

function buildSectionPanel(current: Sector, section: string): SectorPanelView {
  return {
    info: {
      eyebrow: `${texts.professional} / ${current.topic}`,
      title: getSectionTexts(section)?.title ?? section,
      lead: getSectionTexts(section)?.lead ?? current.summary,
    },
    professional: {
      href: getSectorHref(current),
      label: texts.sector.toProfessional,
      variant: ButtonVariant.PRIMARY,
    },
  };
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

/**
 * Канал RELAY: адрес из профиля и кнопка, которая его открывает (почта, Telegram); у резюме —
 * страница резюме в Professional. Вторая кнопка — раздел контактов.
 */
function buildChannelPanel(current: Sector, channel: RelayChannel): SectorPanelView {
  const channelTexts = texts.sector.relay.channels[channel];
  const contact = findChannelContact(content.profile.contacts, channel);
  const resumePath = getSectionPath(ProfessionalSection.RESUME);
  return {
    info: {
      eyebrow: `${texts.sector.relay.eyebrow} / ${channelTexts.title}`,
      title: channelTexts.title,
      lead: contact ? `${contact.value} — ${channelTexts.lead}` : channelTexts.lead,
    },
    action: {
      href: contact
        ? getContactHref(contact)
        : buildProfessionalUrl(professionalUrl, locale, resumePath),
      label: channelTexts.action,
      icon: contact?.kind === 'email' ? '→' : '↗',
    },
    professional: {
      href: getSectorHref(current),
      label: texts.sector.relay.toContacts,
      variant: ButtonVariant.QUIET,
    },
  };
}

/**
 * Фрагмент ECHO: принятый — его текст и кнопка проигрывания, непринятый — «шум»; ниже — стадия
 * сигнала (подсказка, где искать). Пятый фрагмент после расшифровки несёт финальную главу.
 */
function buildFragmentPanel(fragment: EchoFragment): SectorPanelView {
  const view = buildFragmentView(fragment);
  const total = ECHO_FRAGMENTS.length;
  const { open, close } = texts.echo.quote;
  const text = view.visited
    ? `${open}${texts.echo.fragments[fragment].join(' ')}${close}`
    : texts.echo.noise;
  const isFinal = fragment === LISTEN_FRAGMENT && echoStage.value === EchoStage.DECODED;
  const tail = isFinal
    ? `${texts.echo.finalTitle}. ${texts.echo.final.join(' ')}`
    : texts.echo.status[echoStage.value];
  return {
    info: {
      eyebrow: `${texts.echo.eyebrow} / ${view.title} ${texts.echo.of} ${total}`,
      title: view.title,
      lead: `${text} ${tail}`,
      status: view.visited
        ? `${texts.echo.received} · ${found.value.length}/${total}`
        : texts.echo.noiseLabel,
    },
    ...(view.visited ? { play: texts.echo.play } : {}),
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
    'sector-screen__dot--beacon': view.beacon && !isFlat,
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

/** Esc — назад на карту к этой системе; если клавишу уже обработали (диалог) — не трогаем. */
function handleKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || event.defaultPrevented || !sector.value) {
    return;
  }
  void router.push(backTarget.value);
}

/**
 * Визит засчитывается один раз на сектор. Выбрана первая метка, на ECHO — последний принятый
 * фрагмент. Неизвестный ID не считается.
 */
function handleSectorOpen(sectorId: string | undefined): void {
  selectedId.value = (isEcho.value ? found.value.at(-1) : undefined) ?? marks.value[0]?.id;
  playCount.value = 0;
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
