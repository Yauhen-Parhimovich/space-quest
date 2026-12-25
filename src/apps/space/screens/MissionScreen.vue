<template>
  <div v-if="view" class="mission-screen">
    <div class="mission-screen__top">
      <screen-header class="mission-screen__heading" v-bind="view.header" />
      <p class="mission-screen__studied">
        <span class="mission-screen__studied-row">
          {{ labels.studied }} <strong>{{ studied.text }}</strong>
        </span>
        <span class="mission-screen__bar" aria-hidden="true">
          <span class="mission-screen__bar-fill" :style="studied.barStyle" />
        </span>
      </p>
    </div>
    <router-link class="mission-screen__back" :to="view.sector.path">
      <span aria-hidden="true">←</span> {{ view.sector.title }}
    </router-link>
    <scene-backdrop class="mission-screen__scene" :painted="painted">
      <template #anchor="{ anchor }">
        <div class="mission-screen__marker">
          <span :class="getDotClass(anchor.id)" aria-hidden="true" />
          <hud-scene-label
            :class="getLabelClass(anchor.id)"
            v-bind="getSceneLabel(anchor.id)"
            @select="handleSelectLayer(anchor.id)"
          />
        </div>
      </template>
      <template #overlay="{ project }">
        <mission-core
          :case-id="view.id"
          :room="room"
          :layer="layer"
          :project="project"
          :animated="animated"
        />
      </template>
    </scene-backdrop>

    <section class="mission-screen__panel" aria-live="polite" aria-labelledby="mission-layer-title">
      <h2 id="mission-layer-title" class="mission-screen__eyebrow">{{ panel.eyebrow }}</h2>

      <template v-if="panel.isBrief">
        <div v-for="fact in view.brief" :key="fact.id" class="mission-screen__block">
          <h3 class="mission-screen__label">{{ fact.label }}</h3>
          <p class="mission-screen__text">{{ fact.text }}</p>
        </div>
      </template>

      <template v-if="panel.isEngineering">
        <p class="mission-screen__title">{{ view.label }}</p>
        <div class="mission-screen__block">
          <h3 class="mission-screen__label">{{ labels.context }}</h3>
          <p class="mission-screen__text">{{ view.context }}</p>
        </div>
        <div v-if="hasStack" class="mission-screen__block">
          <h3 class="mission-screen__label">{{ labels.stack }}</h3>
          <ul class="mission-screen__tags">
            <li v-for="item in view.stack" :key="item" class="mission-screen__tag">{{ item }}</li>
          </ul>
        </div>
        <div v-if="hasTradeoffs" class="mission-screen__block">
          <h3 class="mission-screen__label">{{ labels.tradeoffs }}</h3>
          <ul class="mission-screen__tradeoffs">
            <li v-for="item in view.tradeoffs" :key="item" class="mission-screen__tradeoff">
              {{ item }}
            </li>
          </ul>
        </div>
        <div v-if="hasClaims" class="mission-screen__block">
          <h3 class="mission-screen__label">{{ labels.claims }}</h3>
          <ul class="mission-screen__claims">
            <li v-for="claim in view.claims" :key="claim.id" class="mission-screen__claim">
              <span class="mission-screen__status">{{ claim.status }}</span>
              <span class="mission-screen__text">{{ claim.statement }}</span>
              <span v-if="claim.note" class="mission-screen__note">{{ claim.note }}</span>
            </li>
          </ul>
        </div>
      </template>

      <template v-if="panel.isExplore">
        <div class="mission-screen__block">
          <h3 class="mission-screen__label">{{ labels.sector }}</h3>
          <p class="mission-screen__text">
            <router-link :to="view.sector.path">{{ view.sector.title }}</router-link>
          </p>
        </div>
        <div v-if="hasLabs" class="mission-screen__block">
          <h3 class="mission-screen__label">{{ labels.labs }}</h3>
          <ul class="mission-screen__labs">
            <li v-for="lab in view.labs" :key="lab.id">{{ lab.title }}</li>
          </ul>
        </div>
      </template>

      <mission-challenge
        v-if="panel.challenge"
        class="mission-screen__challenge"
        :challenge="panel.challenge"
        :passed="challengePassed"
        @pass="handleChallengePass"
      />

      <div class="mission-screen__panel-actions">
        <app-button v-if="panel.next" @click="handleNextLayer">
          {{ panel.next }} <span aria-hidden="true">→</span>
        </app-button>
        <app-button :href="professionalHref" :variant="secondary">
          {{ labels.professional }} <span aria-hidden="true">↗</span>
        </app-button>
      </div>
    </section>

    <section class="mission-screen__layers" aria-labelledby="mission-layers-title">
      <h2 id="mission-layers-title" class="mission-screen__layers-title">
        {{ labels.layersTitle }}
      </h2>
      <ul class="mission-screen__row">
        <li v-for="chip in chips" :key="chip.id">
          <hud-row-chip v-bind="chip.props" @select="handleSelectLayer(chip.id)" />
        </li>
      </ul>
      <p class="mission-screen__hint">{{ labels.hint }}</p>
      <nav class="mission-screen__nav" :aria-label="view.header.title">
        <router-link v-slot="{ href, navigate }" custom :to="view.sector.path">
          <app-button :href="href" :variant="secondary" @click="navigate">
            <span aria-hidden="true">←</span> {{ view.sector.back }}
          </app-button>
        </router-link>
        <app-button :href="professionalHref" :variant="secondary">
          {{ labels.toProfessional }} <span aria-hidden="true">↗</span>
        </app-button>
      </nav>
    </section>
  </div>
  <not-found-screen v-else />
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue';

import { AppButton, ButtonVariant } from '@shared/ui';
import { QualityPreset, RenderMode } from '@modules/renderer';
import { BackdropSlot, findBackdrop, SPACE_BACKDROPS } from '@modules/space-assets';
import type { CaseStudy } from '@modules/content';

import { SoundCue, useSoundStore } from '../audio';
import { buildChallenge } from '../challenge';
import {
  HudRowChip,
  HudSceneLabel,
  MissionChallenge,
  SceneBackdrop,
  ScreenHeader,
} from '../components';
import { useEscapeBack, useSpaceContext, useSpaceNav } from '../composables';
import { getMissionRoom, MissionCore, MissionLayer } from '../mission';
import { findCaseStudy, findSector } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import { buildSlotMarks, getSectorPath, useRenderSettings } from '../scene';
import NotFoundScreen from './NotFoundScreen.vue';
import type { MissionLayerView, MissionScreenProps } from './MissionScreen.types.ts';

/**
 * Миссия по ID кейса — техлаборатория (макеты 1:49–1:51): комната кейса фоном (своя или общая
 * лаборатория, `getMissionRoom`), над её эмиттером голо-ядро кейса, на пультах метки слоёв 1–3
 * и челленджа. Выбранный слой — панель справа (на мобильном — снизу), внизу ряд слоёв, «← К системе» и «Открыть кейс в Professional». Слой
 * выбирают метка, чип или клавиши 1–3; счётчик показывает, сколько слоёв открыто за визит.
 * Открытие известного кейса засчитывается один раз событием `case_inspected`.
 */
const { id } = defineProps<MissionScreenProps>();

const { content, texts } = useSpaceContext();
const { professionalHref } = useSpaceNav();
const progress = useProgressStore();
const sound = useSoundStore();
/** Esc — назад на карту сектора этой миссии. */
useEscapeBack(() => view.value?.sector.path);

const settings = useRenderSettings();
const isFlat = computed(() => settings.value.mode === RenderMode.FLAT);
/** Живое ядро — в 3D выше `low` и без reduced motion; иначе статичный кадр (9.D3). */
const animated = computed(
  () =>
    !isFlat.value && settings.value.quality !== QualityPreset.LOW && !settings.value.reducedMotion,
);
const secondary = ButtonVariant.SECONDARY;
/** Доля кадра, правее которой подпись метки ставится слева от точки — не под панель. */
const labelFlipU = 0.6;
/** Слои, которые считает счётчик «изучено»; челлендж необязателен. */
const studyLayers: readonly MissionLayer[] = [
  MissionLayer.BRIEF,
  MissionLayer.ENGINEERING,
  MissionLayer.EXPLORE,
];
/** Клавиши выбора слоя: 1–3. */
const layerKeys: Readonly<Record<string, MissionLayer>> = {
  '1': MissionLayer.BRIEF,
  '2': MissionLayer.ENGINEERING,
  '3': MissionLayer.EXPLORE,
};

const room = computed(() => getMissionRoom(id));
const backdrop = computed(() => findBackdrop(SPACE_BACKDROPS, room.value.backdrop));

const layer = shallowRef<MissionLayer>(MissionLayer.BRIEF);
const opened = shallowRef<ReadonlySet<MissionLayer>>(new Set([MissionLayer.BRIEF]));

const study = computed(() => findCaseStudy(content, id));

const view = computed(() => study.value && buildView(study.value));

const challenge = computed(() =>
  study.value ? buildChallenge(content, study.value.id) : undefined,
);
const challengePassed = computed(() =>
  study.value ? progress.checkRecorded(ProgressEventType.CHALLENGE_PASSED, study.value.id) : false,
);

const layers = computed(() => {
  const ids = challenge.value ? [...studyLayers, MissionLayer.CHALLENGE] : studyLayers;
  return ids.map((layerId, index) => buildLayer(layerId, index));
});

const marks = computed(() =>
  buildSlotMarks(
    layers.value.map((item) => item.id),
    BackdropSlot.LAYER,
    backdrop.value,
  ),
);

const hasStack = computed(() => (view.value?.stack.length ?? 0) > 0);
const hasTradeoffs = computed(() => (view.value?.tradeoffs.length ?? 0) > 0);
const hasClaims = computed(() => (view.value?.claims.length ?? 0) > 0);
const hasLabs = computed(() => (view.value?.labs.length ?? 0) > 0);

const labels = computed(() => ({
  studied: texts.mission.studied,
  context: texts.mission.context,
  stack: texts.mission.stack,
  tradeoffs: texts.mission.tradeoffs,
  claims: texts.mission.claims,
  sector: texts.mission.sector,
  labs: texts.mission.labs,
  layersTitle: texts.mission.layersTitle,
  hint: isFlat.value ? texts.mission.hintFlat : texts.mission.hint,
  professional: texts.professional,
  toProfessional: texts.mission.toProfessional,
}));

const studied = computed(() => {
  const count = studyLayers.filter((item) => opened.value.has(item)).length;
  const total = studyLayers.length;
  return {
    text: `${count}/${total}`,
    barStyle: { width: `${(count / total) * 100}%` },
  };
});

const painted = computed(() => ({
  backdrop: backdrop.value?.id ?? '',
  quality: settings.value.quality,
  anchors: marks.value.flatMap((mark) => (mark.point ? [{ id: mark.id, point: mark.point }] : [])),
  anchorsLabel: texts.mission.layersTitle,
  portraitFraming: room.value.portraitFraming,
  focus: room.value.focus,
}));

const panel = computed(() => {
  const current = layers.value.find((item) => item.id === layer.value);
  const index = layers.value.findIndex((item) => item.id === layer.value);
  const following = studyLayers[index + 1];
  return {
    eyebrow: current ? `${current.tag} / ${current.name}` : '',
    isBrief: layer.value === MissionLayer.BRIEF,
    isEngineering: layer.value === MissionLayer.ENGINEERING,
    isExplore: layer.value === MissionLayer.EXPLORE,
    challenge: layer.value === MissionLayer.CHALLENGE ? challenge.value : undefined,
    /** Кнопка следующего слоя (мобильный, макет 1:51): «Слой 2». */
    next: following === undefined ? '' : `${texts.mission.layerTag} ${index + 2}`,
  };
});

const chips = computed(() =>
  layers.value.map((item) => ({
    id: item.id,
    props: {
      label: item.chip,
      selected: item.id === layer.value,
      visited: opened.value.has(item.id),
    },
  })),
);

function buildLayer(layerId: MissionLayer, index: number): MissionLayerView {
  const name = texts.mission.layers[layerId];
  if (layerId === MissionLayer.CHALLENGE) {
    return {
      id: layerId,
      tag: name,
      name: texts.mission.challengeHint,
      subtitle: texts.mission.challengeHint,
      chip: `⚑ ${name}`,
    };
  }
  const number = index + 1;
  return {
    id: layerId,
    tag: `${texts.mission.layerTag} ${number}`,
    name,
    subtitle: name,
    chip: `${number} · ${name}`,
  };
}

function buildView(source: CaseStudy) {
  const { brief, engineering, explore } = source;
  const sector = findSector(content, explore.sectorId);
  const sectorTitle = sector?.name ?? explore.sectorId;
  const sectorTopic = sector ? ` · ${sector.topic}` : '';
  return {
    id: source.id,
    label: source.label,
    header: {
      eyebrow: `${texts.mission.eyebrow} / ${sectorTitle}${sectorTopic} / ${source.id}`,
      title: source.title,
      lead: source.summary,
    },
    brief: [
      { id: 'problem', label: texts.mission.problem, text: brief.problem },
      { id: 'decision', label: texts.mission.decision, text: brief.decision },
      { id: 'outcome', label: texts.mission.outcome, text: brief.outcome },
    ],
    context: engineering.context,
    stack: source.stack,
    tradeoffs: engineering.tradeoffs,
    claims: engineering.claims.map((claim, index) => ({
      id: `${index}`,
      statement: claim.statement,
      note: claim.note,
      status: texts.mission.status[claim.status],
    })),
    sector: {
      title: sectorTitle,
      back: `${texts.mission.toSystem} ${sectorTitle}`,
      path: getSectorPath(explore.sectorId),
    },
    labs: explore.labIds.map((labId) => ({
      id: labId,
      title: content.labs.find((lab) => lab.id === labId)?.title ?? labId,
    })),
  };
}

function findLayer(layerId: string): MissionLayerView | undefined {
  return layers.value.find((item) => item.id === layerId);
}

function getSceneLabel(layerId: string): { title: string; subtitle: string; selected: boolean } {
  const item = findLayer(layerId);
  return {
    title: item?.tag ?? layerId,
    subtitle: item?.subtitle ?? '',
    selected: layerId === layer.value,
  };
}

function getDotClass(layerId: string): Record<string, boolean> {
  return {
    'mission-screen__dot': true,
    'mission-screen__dot--selected': layerId === layer.value,
  };
}

function getLabelClass(layerId: string): Record<string, boolean> {
  const u = marks.value.find((mark) => mark.id === layerId)?.point?.u ?? 0;
  return {
    'mission-screen__label-mark': true,
    'mission-screen__label-mark--start': u > labelFlipU,
  };
}

function selectLayer(next: MissionLayer): void {
  if (next === layer.value) {
    return;
  }
  layer.value = next;
  opened.value = new Set([...opened.value, next]);
  sound.play(SoundCue.SELECT);
}

function handleSelectLayer(layerId: string): void {
  const item = findLayer(layerId);
  if (item) {
    selectLayer(item.id);
  }
}

function handleNextLayer(): void {
  const index = studyLayers.indexOf(layer.value);
  const next = studyLayers[index + 1];
  if (next !== undefined) {
    selectLayer(next);
  }
}

/** Клавиши 1–3 выбирают слой; не в полях ввода и не с модификаторами. */
function handleKeydown(event: KeyboardEvent): void {
  const target = event.target;
  const isField =
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
  if (isField || event.altKey || event.ctrlKey || event.metaKey) {
    return;
  }
  const next = layerKeys[event.key];
  if (next !== undefined && view.value) {
    selectLayer(next);
  }
}

function handleMissionOpen(caseId: string | undefined): void {
  if (caseId !== undefined) {
    progress.recordEvent(ProgressEventType.CASE_INSPECTED, caseId);
  }
}

function handleChallengePass(): void {
  if (study.value) {
    progress.recordEvent(ProgressEventType.CHALLENGE_PASSED, study.value.id);
  }
}

watch(() => study.value?.id, handleMissionOpen, { immediate: true });

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped src="./MissionScreen.css" />
