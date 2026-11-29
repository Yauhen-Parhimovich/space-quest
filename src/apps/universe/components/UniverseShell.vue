<template>
  <div class="universe-shell">
    <a class="universe-shell__skip" href="#main">{{ labels.skipLink }}</a>
    <div class="universe-shell__rail">
      <app-nav-rail :items="navItems" :current-id="currentNav" :label="labels.navLabel">
        <template #brand>
          <router-link class="universe-shell__brand" :to="galaxyPath">
            <span class="universe-shell__sigil" aria-hidden="true">⬡</span>
            <span class="universe-shell__brand-text universe-shell__collapsible">
              <span class="universe-shell__brand-name">{{ labels.brandName }}</span>
              <span class="universe-shell__brand-sub">{{ labels.brandSub }}</span>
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
            <span class="universe-shell__glyph" aria-hidden="true">{{ item.glyph }}</span>
            <span class="universe-shell__collapsible">{{ item.label }}</span>
          </router-link>
        </template>
      </app-nav-rail>
    </div>
    <div class="universe-shell__main">
      <header class="universe-shell__topbar">
        <p class="universe-shell__trail">
          <span class="universe-shell__code">DQ / 02</span>
          <span v-for="part in trail" :key="part">{{ part }}</span>
        </p>
        <app-button
          :href="professionalHref"
          :variant="ButtonVariant.SECONDARY"
          :size="ButtonSize.SM"
        >
          <span aria-hidden="true">↗</span> {{ labels.professional }}
        </app-button>
      </header>
      <main id="main" class="universe-shell__content" tabindex="-1">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppButton, AppNavRail, ButtonSize, ButtonVariant } from '@shared/ui';
import type { NavItem } from '@shared/ui';

import { useUniverseContext, useUniverseNav } from '../composables';
import { NAV_ROUTES } from '../model';
import type { UniverseShellSlots } from './UniverseShell.types.ts';

/** Оболочка Universe: рейл глобальной навигации, верхняя панель-HUD и область экрана. */
defineSlots<UniverseShellSlots>();

const { texts } = useUniverseContext();
const { location, currentNav, professionalHref } = useUniverseNav();

const galaxyPath = '/';

const labels = computed(() => ({
  skipLink: texts.skipLink,
  navLabel: texts.navLabel,
  brandName: texts.brandName,
  brandSub: texts.brandSub,
  professional: texts.professional,
}));

const navItems = computed<NavItem[]>(() =>
  NAV_ROUTES.map(({ name, path, glyph }) => ({
    id: name,
    label: texts.nav[name],
    href: path,
    glyph,
  })),
);

/** «UNIVERSE / SECTOR / FORGE»: режим, экран и смысловой ID, если он есть. */
const trail = computed(() => {
  const { name, id } = location.value;
  const parts = [texts.mode, texts.trail[name]];
  return id === '' ? parts : [...parts, id];
});

function getAriaCurrent(current: boolean): 'page' | undefined {
  return current ? 'page' : undefined;
}
</script>

<style scoped src="./UniverseShell.css" />
