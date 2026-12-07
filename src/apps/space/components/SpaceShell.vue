<template>
  <div :class="shellClasses">
    <a class="space-shell__skip" href="#main">{{ labels.skipLink }}</a>
    <nav class="space-shell__rail" :aria-label="labels.navLabel">
      <router-link class="space-shell__brand" :to="galaxyPath" :title="labels.brandTitle">
        <span class="space-shell__sigil" aria-hidden="true">⬡</span>
        <span class="space-shell__brand-code">{{ labels.brandCode }}</span>
      </router-link>
      <ul class="space-shell__nav">
        <li v-for="item in navItems" :key="item.id">
          <router-link :class="item.classes" :to="item.href" :aria-current="item.ariaCurrent">
            <span class="space-shell__glyph" aria-hidden="true">{{ item.glyph }}</span>
            <span class="space-shell__nav-label">{{ item.label }}</span>
          </router-link>
        </li>
      </ul>
    </nav>
    <hud-notice />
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
      <main id="main" class="space-shell__content" tabindex="-1">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';

import { detectCapabilities, QualityPreset, RenderMode } from '@modules/renderer';

import { useSoundStore } from '../audio';
import { useSpaceContext, useSpaceNav } from '../composables';
import { NAV_ROUTES } from '../model';
import {
  getRenderSettings,
  SceneNotice,
  useRenderPreferenceStore,
  useSceneNoticeStore,
} from '../scene';
import HudModeSwitch from './HudModeSwitch.vue';
import HudNotice from './HudNotice.vue';
import type { SpaceShellSlots } from './SpaceShell.types.ts';

/**
 * Оболочка HUD Space (макеты 1:41 и 10:182): стеклянный рейл навигации слева (на мобильном —
 * таб-бар снизу), справа сверху режим сцены, звук и Professional; экран — под ними. Над всем —
 * уведомление о состоянии сцены (9.D3). На пресете `low` стекло HUD без размытия — плотный
 * navy 92 % (9.D3): размытие под панелями — самая дорогая часть кадра на слабых устройствах.
 */
defineSlots<SpaceShellSlots>();

const { texts } = useSpaceContext();
const { currentNav, professionalHref } = useSpaceNav();
const sound = useSoundStore();
const render = useRenderPreferenceStore();
const notices = useSceneNoticeStore();

const galaxyPath = '/';

const labels = computed(() => ({
  skipLink: texts.skipLink,
  navLabel: texts.navLabel,
  brandTitle: `${texts.brandName} ${texts.brandSub}`,
  brandCode: texts.brandCode,
  professional: texts.professional,
  sound: texts.sound.toggle,
}));

const shellClasses = computed(() => ({
  'space-shell': true,
  'space-shell--solid-glass': getRenderSettings(render.preference).quality === QualityPreset.LOW,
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

/**
 * Сохранён явный выбор 3D или Lite, а WebGL на этом устройстве нет — сцены уйдут в 2D, о чём
 * и сообщаем. При «Авто» без WebGL сообщать не о чем: переключатель и так помечает режимы.
 */
function checkWebglChoice(): void {
  const isWebglChoice =
    render.preference === RenderMode.FULL || render.preference === RenderMode.LITE;
  if (isWebglChoice && !detectCapabilities().webgl) {
    notices.show(SceneNotice.WEBGL_UNAVAILABLE);
  }
}

/** Включение — действие пользователя, поэтому банк можно загрузить и запустить прямо здесь. */
function handleSoundToggle(): void {
  void sound.toggle();
}

onMounted(checkWebglChoice);
</script>

<style scoped src="./SpaceShell.css" />
