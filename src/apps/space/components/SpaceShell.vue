<template>
  <div :class="shellClasses">
    <a class="space-shell__skip" href="#main">{{ labels.skipLink }}</a>
    <nav class="space-shell__rail" :aria-label="labels.navLabel">
      <router-link class="space-shell__brand" :to="galaxyPath" :title="labels.brandTitle">
        <span class="space-shell__sigil" aria-hidden="true">⬡</span>
        <span class="space-shell__brand-code">{{ labels.brandCode }}</span>
      </router-link>
      <ul ref="nav" :class="navClasses">
        <li v-for="item in navItems" :key="item.id">
          <router-link :class="item.classes" :to="item.href" :aria-current="item.ariaCurrent">
            <span class="space-shell__glyph" aria-hidden="true">{{ item.glyph }}</span>
            <span class="space-shell__nav-label">{{ item.label }}</span>
          </router-link>
        </li>
      </ul>
    </nav>
    <hud-notice />
    <div class="space-shell__toast" role="status">
      <rank-toast v-if="toastRank" :key="toastRank" :rank="toastRank" @close="closeMilestone" />
    </div>
    <div class="space-shell__main">
      <header class="space-shell__controls">
        <hud-mode-switch />
        <button
          :class="soundClasses"
          type="button"
          :aria-pressed="sound.enabled"
          :aria-label="labels.sound"
          :title="soundTitle"
          @click="handleSoundToggle"
        >
          <span aria-hidden="true">♪</span>
        </button>
        <a class="space-shell__control space-shell__professional" :href="professionalHref">
          {{ labels.professional }} <span aria-hidden="true">↗</span>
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
import { computed, defineAsyncComponent, useTemplateRef } from 'vue';

import { QualityPreset } from '@modules/renderer';

import { useSoundStore } from '../audio';
import {
  loadCinematicLayer,
  useCinematicRoutes,
  useCinematicStore,
  useNavScroll,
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
 * Таб-бар, который не помещается в ширину, прокручивается: края с
 * пунктами за ними гаснут, активный пункт прокручивается в центр (10.A6). Поверх всего — слой
 * киношного перелёта (10.S9b, ленивый чанк) и объявление о прибытии для скринридера. Уход со
 * станции на карту или к другой станции тоже идёт роликом (10.S9d); на отлёте экран под слоем
 * масштабируется. Под строкой управления — тост о новом ранге (10.S5).
 */
defineSlots<SpaceShellSlots>();

const CinematicLayer = defineAsyncComponent(loadCinematicLayer);
// Импорт мимо `finale/index.ts`: тост — отдельный чанк, до первой вехи он не нужен.
const RankToast = defineAsyncComponent(() => import('../finale/RankToast.vue'));

const { texts } = useSpaceContext();
const { currentNav, professionalHref } = useSpaceNav();
const sound = useSoundStore();
const settings = useRenderSettings();
const cinematic = useCinematicStore();
const nav = useTemplateRef<HTMLElement>('nav');
const navEdges = useNavScroll(nav, currentNav);
useCinematicRoutes();
const { milestone, close: closeMilestone } = useRankMilestone();

const galaxyPath = '/';

const labels = computed(() => ({
  skipLink: texts.skipLink,
  navLabel: texts.navLabel,
  brandTitle: `${texts.brandName} ${texts.brandSub}`,
  brandCode: texts.brandCode,
  professional: texts.professional,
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

// Маска-градиент у края, за которым спрятаны пункты таб-бара (10.A6).
const navClasses = computed(() => ({
  'space-shell__nav': true,
  'space-shell__nav--fade-start': navEdges.value.start,
  'space-shell__nav--fade-end': navEdges.value.end,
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
  NAV_ROUTES.map(({ name, path, glyph }) => {
    const current = currentNav.value === name;
    return {
      id: name,
      label: texts.nav[name],
      href: path,
      glyph,
      ariaCurrent: current ? ('page' as const) : undefined,
      classes: ['space-shell__link', { 'space-shell__link--current': current }],
    };
  }),
);

/** Включение — действие пользователя, поэтому банк можно загрузить и запустить прямо здесь. */
function handleSoundToggle(): void {
  void sound.toggle();
}
</script>

<style scoped src="./SpaceShell.css" />
