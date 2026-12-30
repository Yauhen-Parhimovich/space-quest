<template>
  <div v-if="view" class="mission-screen">
    <div class="mission-screen__top" data-hud-row>
      <div class="mission-screen__heading" data-scene-hud>
        <screen-header v-bind="view.header" />
        <p v-if="view.hologram" :id="seeingId" class="mission-screen__seeing">
          <span class="mission-screen__seeing-label">{{ labels.seeing }}</span>
          {{ view.hologram }}
        </p>
      </div>
      <p class="mission-screen__studied" data-scene-hud>
        <span class="mission-screen__studied-row">
          {{ labels.studied }} <strong>{{ studied.text }}</strong>
        </span>
        <span class="mission-screen__bar" aria-hidden="true">
          <span class="mission-screen__bar-fill" :style="studied.barStyle" />
        </span>
      </p>
    </div>
    <router-link class="mission-screen__back dq-touch-target" data-scene-hud :to="view.sector.path">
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
        <mission-hologram
          v-if="placed"
          :key="view.id"
          v-bind="placed"
          :layer="layer"
          :project="project"
          :animated="animated"
          :quality="settings.quality"
          :alt="labels.hologramAlt"
          :described-by="seeingTarget"
        />
      </template>
    </scene-backdrop>

    <section
      class="mission-screen__panel"
      data-scene-hud
      aria-live="polite"
      aria-labelledby="mission-layer-title"
    >
      <!-- Ключ: новый слой открывается с начала, даже если прошлый был прокручен. -->
      <hud-scroll-text :key="layer" class="mission-screen__panel-body">
        <h2 id="mission-layer-title" :class="panel.eyebrowClass">{{ panel.eyebrow }}</h2>

        <template v-if="panel.isBrief">
          <div v-for="fact in view.brief" :key="fact.id" class="mission-screen__block">
            <h3 class="mission-screen__label">{{ fact.label }}</h3>
            <p class="mission-screen__text">{{ fact.text }}</p>
          </div>
        </template>

        <template v-if="panel.isEngineering">
          <p class="mission-screen__title">{{ view.label }}</p>
          <div class="mission-screen__block">
            <h3 class="mission-screen__label">{{ labels.contribution }}</h3>
            <ul class="mission-screen__claims">
              <li v-for="item in view.contribution" :key="item" class="mission-screen__text">
                {{ item }}
              </li>
            </ul>
          </div>
          <div v-if="view.context" class="mission-screen__block">
            <h3 class="mission-screen__label">{{ labels.context }}</h3>
            <p class="mission-screen__text">{{ view.context }}</p>
          </div>
          <div v-if="hasStack" class="mission-screen__block">
            <h3 class="mission-screen__label">{{ labels.stack }}</h3>
            <ul class="mission-screen__tags">
              <li v-for="item in view.stack" :key="item" class="mission-screen__tag">
                {{ item }}
              </li>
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
              <router-link class="mission-screen__link" :to="view.sector.path">
                {{ view.sector.title }}
              </router-link>
            </p>
          </div>
          <div v-if="hasLabs" class="mission-screen__block">
            <h3 class="mission-screen__label">{{ labels.labs }}</h3>
            <ul class="mission-screen__labs">
              <li v-for="lab in view.labs" :key="lab.id">
                <router-link class="mission-screen__link" :to="lab.path">{{
                  lab.title
                }}</router-link>
              </li>
            </ul>
          </div>
        </template>

        <mission-challenge
          v-if="panel.challenge"
          :key="panel.challenge.caseId"
          class="mission-screen__challenge"
          :challenge="panel.challenge"
          :passed="passed"
          :next-path="nextPath"
          @pass="passChallenge"
        />
      </hud-scroll-text>

      <div class="mission-screen__panel-actions">
        <app-button v-if="panel.next" @click="handleNextLayer">
          {{ panel.next }} <span aria-hidden="true">→</span>
        </app-button>
        <app-button :href="professionalHref" :variant="secondary">
          {{ labels.professional }} <span aria-hidden="true">↗</span>
        </app-button>
      </div>
    </section>

    <section class="mission-screen__layers" data-scene-hud aria-labelledby="mission-layers-title">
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
import { findBackdrop, SPACE_BACKDROPS } from '@modules/space-assets';

import { SoundCue, useSoundStore } from '../audio';
import {
  HudRowChip,
  HudSceneLabel,
  HudScrollText,
  SceneBackdrop,
  ScreenHeader,
} from '../components';
import { useEscapeBack, useSpaceContext, useSpaceNav } from '../composables';
import {
  buildLayerMarks,
  buildMissionLayer,
  buildMissionView,
  getKeyLayer,
  getMissionRoom,
  MissionHologram,
  MissionLayer,
  placeCaseHologram,
  STUDY_LAYERS,
} from '../mission';
import { MissionChallenge, useMissionChallenge } from '../mission-challenge';
import { findCaseStudy } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import { useRenderSettings } from '../scene';
import NotFoundScreen from './NotFoundScreen.vue';
import type { MissionLayerView } from '../mission';
import type { MissionScreenProps } from './MissionScreen.types.ts';

/**
 * Миссия по ID кейса — техлаборатория (макеты 1:49–1:51): комната кейса фоном (своя или общая
 * лаборатория, `getMissionRoom`), над её проектором голограмма кейса (10.S8), метки слоёв 1–3 — на
 * узлах голограммы, челлендж — на своём пульте; в шапке строка «что вы видите» описывает голограмму. Выбранный слой — панель справа (на мобильном — снизу), внизу ряд слоёв, «← К системе» и «Открыть кейс в Professional». Слой
 * выбирают метка, чип или клавиши 1–3; счётчик показывает, сколько слоёв открыто за визит.
 * Открытие известного кейса засчитывается один раз событием `case_inspected`.
 */
const { id } = defineProps<MissionScreenProps>();

const context = useSpaceContext();
const { content, texts } = context;
const { professionalHref } = useSpaceNav();
const progress = useProgressStore();
const { challenge, passed, passedEyebrow, nextPath, passChallenge } = useMissionChallenge(() => id);
const sound = useSoundStore();
/** Esc — назад на карту сектора этой миссии. */
useEscapeBack(() => view.value?.sector.path);

const settings = useRenderSettings();
const isFlat = computed(() => settings.value.mode === RenderMode.FLAT);
/** Живая голограмма — в 3D выше `low` и без reduced motion; иначе статичный кадр (9.D3). */
const animated = computed(
  () =>
    !isFlat.value && settings.value.quality !== QualityPreset.LOW && !settings.value.reducedMotion,
);
const secondary = ButtonVariant.SECONDARY;
/** id строки «что вы видите»: она описывает голограмму. */
const seeingId = 'mission-hologram-seeing';
const room = computed(() => getMissionRoom(id));
const backdrop = computed(() => findBackdrop(SPACE_BACKDROPS, room.value.backdrop));
/** Нарисованная голограмма кейса на комнате (10.S8); без неё — нарисованное ядро фона. */
const placed = computed(() => placeCaseHologram(id, backdrop.value));

const layer = shallowRef<MissionLayer>(MissionLayer.BRIEF);
const opened = shallowRef<ReadonlySet<MissionLayer>>(new Set([MissionLayer.BRIEF]));

const study = computed(() => findCaseStudy(content, id));

const view = computed(() => study.value && buildMissionView(context, study.value));

const layers = computed(() => {
  const ids = challenge.value ? [...STUDY_LAYERS, MissionLayer.CHALLENGE] : STUDY_LAYERS;
  return ids.map((layerId, index) =>
    buildMissionLayer(texts, layerId, index, challenge.value?.kind),
  );
});

const marks = computed(() =>
  buildLayerMarks(
    layers.value.map((item) => item.id),
    backdrop.value,
    placed.value?.hologram,
  ),
);

/** Строка «что вы видите» описывает голограмму для скринридера. */
const seeingTarget = computed(() => (view.value?.hologram ? seeingId : undefined));

const hasStack = computed(() => (view.value?.stack.length ?? 0) > 0);
const hasTradeoffs = computed(() => (view.value?.tradeoffs.length ?? 0) > 0);
const hasClaims = computed(() => (view.value?.claims.length ?? 0) > 0);
const hasLabs = computed(() => (view.value?.labs.length ?? 0) > 0);

const labels = computed(() => ({
  studied: texts.mission.studied,
  contribution: texts.mission.contribution,
  context: texts.mission.context,
  stack: texts.mission.stack,
  tradeoffs: texts.mission.tradeoffs,
  claims: texts.mission.claims,
  sector: texts.mission.sector,
  labs: texts.mission.labs,
  layersTitle: texts.mission.layersTitle,
  seeing: texts.mission.seeing,
  hologramAlt: texts.mission.hologramAlt,
  hint: isFlat.value ? texts.mission.hintFlat : texts.mission.hint,
  professional: texts.professional,
  toProfessional: texts.mission.toProfessional,
}));

const studied = computed(() => {
  const count = STUDY_LAYERS.filter((item) => opened.value.has(item)).length;
  const total = STUDY_LAYERS.length;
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
  lightOverlay: Boolean(placed.value),
}));

const panel = computed(() => {
  const current = layers.value.find((item) => item.id === layer.value);
  const index = layers.value.findIndex((item) => item.id === layer.value);
  const following = STUDY_LAYERS[index + 1];
  const isChallenge = layer.value === MissionLayer.CHALLENGE;
  const isDebrief = isChallenge && passed.value;
  // У челленджа задание — заголовок самого блока, в надзаголовке оно повторилось бы.
  const layerEyebrow = isChallenge ? (current?.tag ?? '') : getLayerEyebrow(current);
  return {
    eyebrow: isDebrief ? passedEyebrow.value : layerEyebrow,
    eyebrowClass: {
      'mission-screen__eyebrow': true,
      'mission-screen__eyebrow--passed': isDebrief,
    },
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

function getLayerEyebrow(current: MissionLayerView | undefined): string {
  return current ? `${current.tag} / ${current.name}` : '';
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
  const mark = marks.value.find((item) => item.id === layerId);
  return {
    'mission-screen__label-mark': true,
    'mission-screen__label-mark--start': Boolean(mark?.start),
    'mission-screen__label-mark--beside': Boolean(mark?.beside),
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
  const index = STUDY_LAYERS.indexOf(layer.value);
  const next = STUDY_LAYERS[index + 1];
  if (next !== undefined) {
    selectLayer(next);
  }
}

/** Клавиши 1–3 выбирают слой. */
function handleKeydown(event: KeyboardEvent): void {
  const next = getKeyLayer(event);
  if (next !== undefined && view.value) {
    selectLayer(next);
  }
}

/** Экран не пересоздаётся при переходе к следующей миссии: слои начинаются заново. */
function handleMissionOpen(caseId: string | undefined): void {
  layer.value = MissionLayer.BRIEF;
  opened.value = new Set([MissionLayer.BRIEF]);
  if (caseId !== undefined) {
    progress.recordEvent(ProgressEventType.CASE_INSPECTED, caseId);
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
