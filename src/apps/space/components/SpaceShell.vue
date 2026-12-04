<template>
  <div class="space-shell">
    <a class="space-shell__skip" href="#main">{{ labels.skipLink }}</a>
    <div class="space-shell__rail">
      <app-nav-rail :items="navItems" :current-id="currentNav" :label="labels.navLabel">
        <template #brand>
          <router-link class="space-shell__brand" :to="galaxyPath">
            <span class="space-shell__sigil" aria-hidden="true">⬡</span>
            <span class="space-shell__brand-text space-shell__collapsible">
              <span class="space-shell__brand-name">{{ labels.brandName }}</span>
              <span class="space-shell__brand-sub">{{ labels.brandSub }}</span>
            </span>
          </router-link>
        </template>
        <template #link="{ item, current, linkClass }">
          <router-link
            :class="linkClass"
            :to="item.href"
            :aria-current="getAriaCurrent(current)"
            :title="item.label"
          >
            <span class="space-shell__glyph" aria-hidden="true">{{ item.glyph }}</span>
            <span class="space-shell__collapsible">{{ item.label }}</span>
          </router-link>
        </template>
      </app-nav-rail>
    </div>
    <div class="space-shell__main">
      <header class="space-shell__topbar">
        <p class="space-shell__trail">
          <span class="space-shell__code">DQ / 02</span>
          <span v-for="part in trail" :key="part">{{ part }}</span>
        </p>
        <app-button
          class="space-shell__sound"
          :variant="ButtonVariant.QUIET"
          :size="ButtonSize.SM"
          :aria-pressed="sound.enabled"
          @click="handleSoundToggle"
        >
          <span aria-hidden="true">♪</span> {{ labels.sound }}
          <span class="space-shell__sound-state" aria-hidden="true">{{ soundState }}</span>
        </app-button>
        <app-button
          :href="professionalHref"
          :variant="ButtonVariant.SECONDARY"
          :size="ButtonSize.SM"
        >
          <span aria-hidden="true">↗</span> {{ labels.professional }}
        </app-button>
      </header>
      <main id="main" class="space-shell__content" tabindex="-1">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppButton, AppNavRail, ButtonSize, ButtonVariant } from '@shared/ui';
import type { NavItem } from '@shared/ui';

import { useSoundStore } from '../audio';
import { useSpaceContext, useSpaceNav } from '../composables';
import { NAV_ROUTES } from '../model';
import type { SpaceShellSlots } from './SpaceShell.types.ts';

/** Оболочка Space: рейл глобальной навигации, верхняя панель-HUD и область экрана. */
defineSlots<SpaceShellSlots>();

const { texts } = useSpaceContext();
const { location, currentNav, professionalHref } = useSpaceNav();
const sound = useSoundStore();

const galaxyPath = '/';

const labels = computed(() => ({
  skipLink: texts.skipLink,
  navLabel: texts.navLabel,
  brandName: texts.brandName,
  brandSub: texts.brandSub,
  professional: texts.professional,
  sound: texts.sound.toggle,
}));

const soundState = computed(() => (sound.enabled ? texts.sound.on : texts.sound.off));

const navItems = computed<NavItem[]>(() =>
  NAV_ROUTES.map(({ name, path, glyph }) => ({
    id: name,
    label: texts.nav[name],
    href: path,
    glyph,
  })),
);

/** «SPACE / SECTOR / FORGE»: режим, экран и смысловой ID, если он есть. */
const trail = computed(() => {
  const { name, id } = location.value;
  const parts = [texts.mode, texts.trail[name]];
  return id === '' ? parts : [...parts, id];
});

/** Включение — действие пользователя, поэтому банк можно загрузить и запустить прямо здесь. */
function handleSoundToggle(): void {
  void sound.toggle();
}

function getAriaCurrent(current: boolean): 'page' | undefined {
  return current ? 'page' : undefined;
}
</script>

<style scoped src="./SpaceShell.css" />
