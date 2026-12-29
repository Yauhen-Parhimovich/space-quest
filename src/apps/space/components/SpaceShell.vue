<template>
  <div :class="shellClasses">
    <a class="space-shell__skip" href="#main">{{ labels.skipLink }}</a>
    <nav class="space-shell__rail" data-scene-hud :aria-label="labels.navLabel">
      <router-link class="space-shell__brand" :to="galaxyPath" :title="labels.brandTitle">
        <span class="space-shell__sigil" aria-hidden="true">⬡</span>
        <span class="space-shell__brand-code">{{ labels.brandCode }}</span>
      </router-link>
      <ul class="space-shell__nav">
        <li v-for="item in navItems" :key="item.id" :class="item.itemClasses">
          <router-link :class="item.classes" :to="item.href" :aria-current="item.ariaCurrent">
            <app-icon :name="item.icon" :size="22" />
            <span class="space-shell__nav-label">{{ item.label }}</span>
          </router-link>
        </li>
        <li class="space-shell__nav-more">
          <button
            :class="moreClasses"
            type="button"
            aria-haspopup="dialog"
            :aria-expanded="isMoreOpen"
            @click="openMore"
          >
            <app-icon :name="IconName.MORE" :size="22" />
            <span class="space-shell__nav-label">{{ labels.more }}</span>
          </button>
        </li>
      </ul>
    </nav>
    <space-more-sheet v-if="isMoreRequested" v-model:open="isMoreOpen" />
    <hud-notice />
    <div class="space-shell__toast" role="status">
      <rank-toast v-if="toastRank" :key="toastRank" :rank="toastRank" @close="closeMilestone" />
    </div>
    <div class="space-shell__main">
      <header class="space-shell__controls">
        <p class="space-shell__title" data-scene-hud>{{ screenTitle }}</p>
        <hud-mode-switch class="space-shell__mode" data-scene-hud />
        <button
          :class="soundClasses"
          data-scene-hud
          type="button"
          :aria-pressed="sound.enabled"
          :aria-label="labels.sound"
          :title="soundTitle"
          @click="handleSoundToggle"
        >
          <app-icon :name="IconName.SOUND" :size="18" />
        </button>
        <a
          class="space-shell__control space-shell__professional dq-touch-target"
          data-scene-hud
          :href="professionalHref"
        >
          {{ labels.professional }}
          <app-icon :name="IconName.EXTERNAL" :size="16" />
        </a>
      </header>
      <main id="main" class="space-shell__content" :style="contentStyle" tabindex="-1">
        <slot />
      </main>
    </div>
    <p class="dq-visually-hidden" aria-live="polite">{{ announcement }}</p>
    <cinematic-layer v-if="isCinematic" />
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, shallowRef, watch } from 'vue';
import { useRoute } from 'vue-router';

import { AppIcon, IconName } from '@shared/ui';
import { QualityPreset } from '@modules/renderer';

import { useSoundStore } from '../audio';
import {
  loadCinematicLayer,
  useCinematicRoutes,
  useCinematicStore,
  useRankMilestone,
  useSpaceContext,
  useSpaceNav,
} from '../composables';
import { NAV_ROUTES } from '../model';
import { useRenderSettings } from '../scene';
import HudModeSwitch from './HudModeSwitch.vue';
import HudNotice from './HudNotice.vue';
import type { SpaceShellSlots } from './SpaceShell.types.ts';

/**
 * Оболочка HUD Space (макеты 1:41 и 10:182): стеклянный рейл навигации слева (на мобильном —
 * таб-бар снизу), справа сверху режим сцены, звук и Professional; экран — под ними. Над всем —
 * уведомление о состоянии сцены (9.D3). На пресете `low` стекло HUD без размытия — плотный
 * navy 92 % (9.D3): размытие под панелями — самая дорогая часть кадра на слабых устройствах.
 * На телефоне (10.D6) в таб-баре четыре раздела и «Ещё»: остальные разделы, графика и звук — в
 * листе, а сверху остаются название раздела и Professional. Поверх всего — слой
 * киношного перелёта (10.S9b, ленивый чанк) и объявление о прибытии для скринридера. Уход со
 * станции на карту или к другой станции тоже идёт роликом (10.S9d); на отлёте экран под слоем
 * масштабируется. Под строкой управления — тост о новом ранге (10.S5).
 */
defineSlots<SpaceShellSlots>();

const CinematicLayer = defineAsyncComponent(loadCinematicLayer);
// Импорт мимо `finale/index.ts`: тост — отдельный чанк, до первой вехи он не нужен.
const RankToast = defineAsyncComponent(() => import('../finale/RankToast.vue'));

// Лист «Ещё» нужен только на телефоне: с ним приходит и диалог UI-кита.
const SpaceMoreSheet = defineAsyncComponent(() => import('./SpaceMoreSheet.vue'));

const { texts } = useSpaceContext();
const route = useRoute();
const { currentNav, professionalHref } = useSpaceNav();
const sound = useSoundStore();
const settings = useRenderSettings();
const cinematic = useCinematicStore();
useCinematicRoutes();
const { milestone, close: closeMilestone } = useRankMilestone();

const galaxyPath = '/';

const isMoreOpen = shallowRef(false);
/** Лист появляется в разметке с первого открытия и дальше остаётся: его чанк грузится по нажатию. */
const isMoreRequested = shallowRef(false);

const labels = computed(() => ({
  skipLink: texts.skipLink,
  navLabel: texts.navLabel,
  brandTitle: `${texts.brandName} ${texts.brandSub}`,
  brandCode: texts.brandCode,
  professional: texts.professional,
  more: texts.more.title,
  sound: texts.sound.toggle,
}));

const isCinematic = computed(() => cinematic.active && cinematic.ready);
/** Веха, полученная под роликом, ждёт его конца. */
const toastRank = computed(() => (cinematic.active ? undefined : milestone.value));
const announcement = computed(() => cinematic.announcement);

/** Отлёт на карту: экран под слоем уменьшается или наплывает, лишнее за краем срезано. */
const isScaled = computed(() => cinematic.contentScale !== 1);

const contentStyle = computed(() =>
  isScaled.value ? { transform: `scale(${cinematic.contentScale})` } : undefined,
);

const shellClasses = computed(() => ({
  'space-shell': true,
  'space-shell--solid-glass': settings.value.quality === QualityPreset.LOW,
  'space-shell--scaled': isScaled.value,
}));

const soundTitle = computed(
  () => `${texts.sound.toggle}: ${sound.enabled ? texts.sound.on : texts.sound.off}`,
);

const soundClasses = computed(() => [
  'space-shell__control',
  'space-shell__sound',
  { 'space-shell__sound--on': sound.enabled },
]);

const navItems = computed(() =>
  NAV_ROUTES.map(({ name, path, icon, inMore }) => {
    const current = currentNav.value === name;
    return {
      id: name,
      label: texts.nav[name],
      href: path,
      icon,
      ariaCurrent: current ? ('page' as const) : undefined,
      itemClasses: { 'space-shell__nav-extra': inMore },
      // Пока лист открыт, подсвечена только «Ещё».
      classes: [
        'space-shell__link',
        { 'space-shell__link--current': current && !isMoreOpen.value },
      ],
    };
  }),
);

/** «Ещё» подсвечена, пока лист открыт или открыт раздел из него. */
const moreClasses = computed(() => [
  'space-shell__link',
  {
    'space-shell__link--current':
      isMoreOpen.value ||
      NAV_ROUTES.some(({ name, inMore }) => inMore && name === currentNav.value),
  },
]);

/** Название раздела в верхней строке на телефоне; у ненайденной страницы раздела нет. */
const screenTitle = computed(
  () => navItems.value.find((item) => item.id === currentNav.value)?.label ?? texts.brandName,
);

function openMore(): void {
  isMoreRequested.value = true;
  isMoreOpen.value = true;
}

function closeMore(): void {
  isMoreOpen.value = false;
}

/** Включение — действие пользователя, поэтому банк можно загрузить и запустить прямо здесь. */
function handleSoundToggle(): void {
  void sound.toggle();
}

// Кнопка «Назад» тоже уводит с экрана: лист не должен остаться поверх нового.
watch(() => route.path, closeMore);
</script>

<style scoped src="./SpaceShell.css" />
