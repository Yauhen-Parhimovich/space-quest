<template>
  <div class="galaxy-screen">
    <div class="galaxy-screen__top" data-hud-row>
      <screen-header class="galaxy-screen__heading" data-scene-hud v-bind="header" />
      <p class="galaxy-screen__visited" data-scene-hud>
        <span class="galaxy-screen__visited-row">
          {{ labels.visited }} <strong>{{ visited.text }}</strong>
        </span>
        <span class="galaxy-screen__bar" aria-hidden="true">
          <span class="galaxy-screen__bar-fill" :style="visited.barStyle" />
        </span>
      </p>
    </div>
    <intro-card
      v-if="isIntroOpen"
      :steps="steps"
      @start="handleRouteStart"
      @close="handleIntroClose"
    />
    <first-action-hint
      class="galaxy-screen__hint-card"
      :shown="isHintShown"
      @dismiss="dismissHint"
    />
    <route-tracker
      v-if="tracker"
      ref="trackerPanel"
      class="galaxy-screen__route"
      :tracker="tracker"
      @finish="finishRoute"
    />
    <scene-backdrop class="galaxy-screen__scene" :painted="painted">
      <template #anchor="{ anchor }">
        <div class="galaxy-screen__marker">
          <span v-if="checkRingShown(anchor.id)" class="galaxy-screen__ring" aria-hidden="true" />
          <span v-if="getNextTag(anchor.id)" class="galaxy-screen__target" aria-hidden="true" />
          <hud-scene-label
            class="galaxy-screen__label"
            :style="getLabelStyle(anchor.id)"
            v-bind="getSceneLabel(anchor.id)"
            @select="handleSelect(anchor.id)"
          />
        </div>
      </template>
    </scene-backdrop>
    <hud-selected-panel v-if="panel" class="galaxy-screen__panel" v-bind="panel.info">
      <router-link v-if="isFlat" v-slot="{ href, navigate }" custom :to="panel.path">
        <app-button :href="href" @click="navigate">
          {{ labels.go }} <span aria-hidden="true">→</span>
        </app-button>
      </router-link>
      <app-button v-else :disabled="isFlying" @click="handleFly">
        {{ labels.fly }} <span aria-hidden="true">→</span>
      </app-button>
      <app-button v-if="panel.professionalHref" :href="panel.professionalHref" :variant="quiet">
        {{ labels.toProfessional }} <span aria-hidden="true">↗</span>
      </app-button>
    </hud-selected-panel>
    <section class="galaxy-screen__systems" data-scene-hud aria-labelledby="galaxy-systems-title">
      <h2 id="galaxy-systems-title" class="galaxy-screen__systems-title">
        {{ labels.sectorsTitle }}
      </h2>
      <ul ref="row" class="galaxy-screen__row">
        <li v-for="chip in chips" :key="chip.id" :data-sector-id="chip.id">
          <hud-row-chip v-bind="chip.props" @select="handleSelect(chip.id)" />
        </li>
      </ul>
      <p class="galaxy-screen__hint">{{ labels.hint }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, shallowRef, useTemplateRef } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { AppButton, ButtonVariant } from '@shared/ui';
import { SectorId } from '@modules/content';
import { RenderMode } from '@modules/renderer';
import { findBackdrop, GalaxyBackdrop, SPACE_BACKDROPS } from '@modules/space-assets';
import type { Sector } from '@modules/content';

import { SoundCue, useSoundStore } from '../audio';
import {
  FirstActionHint,
  HudRowChip,
  HudSceneLabel,
  HudSelectedPanel,
  IntroCard,
  RouteTracker,
  SceneBackdrop,
  ScreenHeader,
} from '../components';
import { useCinematicStore, useSpaceContext } from '../composables';
import { buildProfessionalUrl, CinematicKind, getProfessionalPath, RouteName } from '../model';
import { useOnboarding } from '../onboarding';
import { ProgressEventType, useProgressStore } from '../progress';
import {
  buildGalaxyAnchors,
  checkCinematicShown,
  GALAXY_LANDSCAPE_FOCUS,
  GALAXY_PORTRAIT_FRAMING,
  GALAXY_SYSTEM_QUERY,
  getLabelOffset,
  getSectorPath,
  useCinematicPreferenceStore,
  useRenderSettings,
} from '../scene';
import type { HudSceneLabelProps } from '../components';

/**
 * Карта галактики — звёздная система (раскладка HUD по макетам 1:41 / 10:56 / 10:182, фон —
 * картинка автора 07.12): нарисованный фон, станции —
 * метками по точкам кадра, кольцо выбора — живой слой поверх. Выбор метки или чипа ряда
 * показывает панель системы; «Лететь к системе» запускает киношный перелёт (слой в оболочке, он же
 * открывает сектор). В 2D и при reduced motion — без кольца и ролика, переход сразу; так же — с
 * выключенной настройкой «Киношные перелёты». На узком экране кадр держит выбранную станцию.
 * Поверх карты — знакомство (10.S1): карточка первого визита, быстрый маршрут, подсказка.
 * После свободного полёта в адресе приходит ближайшая система — она выбрана, фокус на её чипе.
 */
const { content, texts, locale, professionalUrl } = useSpaceContext();
const route = useRoute();
const router = useRouter();
const progress = useProgressStore();
const sound = useSoundStore();
const cinematic = useCinematicStore();
const cinematicPreference = useCinematicPreferenceStore();

const row = useTemplateRef<HTMLElement>('row');
const trackerPanel = useTemplateRef('trackerPanel');

const {
  steps,
  isIntroOpen,
  isHintShown,
  tracker,
  getNextTag,
  closeIntro,
  startRoute,
  finishRoute,
  dismissHint,
} = useOnboarding();

const settings = useRenderSettings();
const isFlat = computed(() => settings.value.mode === RenderMode.FLAT);
/** Ролика нет в 2D, при reduced motion и с выключенной настройкой «Киношные перелёты»: переход сразу. */
const hasFlight = computed(() => checkCinematicShown(cinematicPreference.enabled, settings.value));
const quiet = ButtonVariant.QUIET;
const backdrop = findBackdrop(SPACE_BACKDROPS, GalaxyBackdrop.SYSTEM);

const selectedId = shallowRef(getInitialId());

const anchors = buildGalaxyAnchors(content.sectors, backdrop);

const header = computed(() => ({
  eyebrow: texts.galaxy.eyebrow,
  title: texts.galaxy.title,
  lead: texts.galaxy.lead,
}));

const labels = computed(() => ({
  sectorsTitle: texts.galaxy.sectorsTitle,
  visited: texts.galaxy.visited,
  fly: texts.galaxy.fly,
  go: texts.galaxy.go,
  toProfessional: texts.galaxy.toProfessional,
  hint: isFlat.value ? texts.galaxy.hintFlat : texts.galaxy.hint,
}));

const isFlying = computed(() => cinematic.active);

const painted = computed(() => {
  const focus = findAnchor(selectedId.value)?.point;
  return {
    backdrop: GalaxyBackdrop.SYSTEM,
    quality: settings.value.quality,
    anchors,
    anchorsLabel: texts.galaxy.sceneLabel,
    portraitFraming: GALAXY_PORTRAIT_FRAMING,
    landscapeFocus: GALAXY_LANDSCAPE_FOCUS,
    ...(focus === undefined ? {} : { focus }),
  };
});

const visited = computed(() => {
  const count = content.sectors.filter((sector) => checkVisited(sector.id)).length;
  const total = content.sectors.length;
  return {
    text: `${count}/${total}`,
    barStyle: { width: `${total === 0 ? 0 : (count / total) * 100}%` },
  };
});

const selected = computed(() => content.sectors.find((sector) => sector.id === selectedId.value));

const panel = computed(() => selected.value && buildPanel(selected.value));

const chips = computed(() =>
  content.sectors.map((sector) => ({
    id: sector.id,
    props: {
      label: sector.name,
      tag: getNextTag(sector.id),
      selected: sector.id === selectedId.value,
      visited: checkVisited(sector.id),
    },
  })),
);

/** Система из адреса (возврат из полёта), иначе следующая по маршруту, иначе первая по порядку. */
function getInitialId(): string | undefined {
  const id = route.query[GALAXY_SYSTEM_QUERY] ?? tracker.value?.current?.sectorId;
  const fromQuery = content.sectors.find((sector) => sector.id === id);
  return (fromQuery ?? content.sectors[0])?.id;
}

function findAnchor(id: string | undefined): (typeof anchors)[number] | undefined {
  return anchors.find((anchor) => anchor.id === id);
}

function checkVisited(id: string): boolean {
  return progress.checkRecorded(ProgressEventType.SECTOR_VISIT, id);
}

function buildPanel(sector: Sector): {
  info: { eyebrow: string; title: string; lead: string; status: string };
  path: string;
  professionalHref: string | undefined;
} {
  const professionalPath = getProfessionalPath({ name: RouteName.SECTOR, id: sector.id }, content);
  return {
    info: {
      eyebrow: `${texts.galaxy.sectorEyebrow} / ${sector.topic}`,
      title: sector.name,
      lead: sector.summary,
      status: checkVisited(sector.id) ? texts.galaxy.statusVisited : texts.galaxy.statusNew,
    },
    path: getSectorPath(sector.id),
    professionalHref:
      sector.professionalSection === undefined
        ? undefined
        : buildProfessionalUrl(professionalUrl, locale, professionalPath),
  };
}

function getSceneLabel(id: string): HudSceneLabelProps {
  const sector = content.sectors.find((item) => item.id === id);
  return {
    title: sector?.name ?? id,
    subtitle: sector?.subtitle ?? '',
    tag: getNextTag(id),
    selected: id === selectedId.value,
    signal: id === SectorId.ECHO,
  };
}

/** Сдвиг подписи — переменными: на узком экране CSS ставит все подписи под станцию. */
function getLabelStyle(id: string): Record<string, string> {
  const offset = getLabelOffset(id);
  return { '--label-x': `${offset.x}px`, '--label-y': `${offset.y}px` };
}

/** Кольцо выбора — живой объект: только у выбранной станции и не в 2D. */
function checkRingShown(id: string): boolean {
  return !isFlat.value && id === selectedId.value;
}

function handleSelect(id: string): void {
  if (isFlying.value || id === selectedId.value) {
    return;
  }
  selectedId.value = id;
  dismissHint();
  sound.play(SoundCue.SELECT);
}

/** Перелёт: ролик в оболочке сам откроет обзор сектора; не загрузился ролик — переход сразу. */
async function handleFly(): Promise<void> {
  const id = selectedId.value;
  if (id === undefined) {
    return;
  }
  dismissHint();
  const path = getSectorPath(id);
  if (!hasFlight.value) {
    await router.push(path);
    return;
  }
  try {
    await cinematic.start({ kind: CinematicKind.FLIGHT, targetId: id, path });
  } catch (error) {
    console.warn('Space cinematic flight failed to load', error);
    await router.push(path);
  }
}

/** Маршрут начат: выбрана система его следующей точки, фокус — на трекере. */
async function handleRouteStart(): Promise<void> {
  startRoute();
  selectedId.value = tracker.value?.current?.sectorId ?? selectedId.value;
  await nextTick();
  trackerPanel.value?.focus();
}

async function handleIntroClose(): Promise<void> {
  closeIntro();
  await nextTick();
  focusSelectedSystem();
}

/** Фокус на чипе выбранной системы — после карточки знакомства и свободного полёта. */
function focusSelectedSystem(): void {
  const item = [...(row.value?.querySelectorAll<HTMLElement>('[data-sector-id]') ?? [])].find(
    (element) => element.dataset['sectorId'] === selectedId.value,
  );
  item?.querySelector('button')?.focus();
}

onMounted(() => {
  if (typeof route.query[GALAXY_SYSTEM_QUERY] === 'string') {
    focusSelectedSystem();
  }
});
</script>

<style scoped src="./GalaxyScreen.css" />
