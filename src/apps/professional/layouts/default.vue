<template>
  <div class="shell">
    <a class="shell__skip" href="#main">{{ labels.skipLink }}</a>
    <div class="shell__rail">
      <app-nav-rail :items="railItems" :current-id="railCurrentId" :label="labels.label">
        <template #brand>
          <nuxt-link class="shell__brand" :to="homePath">
            <span class="shell__sigil" aria-hidden="true">⬡</span>
            <span class="shell__brand-text shell__collapsible">
              <span class="shell__brand-name">{{ profileName }}</span>
              <span class="shell__brand-sub">{{ labels.brandSub }}</span>
            </span>
          </nuxt-link>
        </template>
        <template #link="{ item, current, linkClass }">
          <nuxt-link
            :class="linkClass"
            :to="item.href"
            :aria-current="getAriaCurrent(current)"
            :title="item.label"
          >
            <span class="shell__glyph" aria-hidden="true">{{ item.glyph }}</span>
            <span class="shell__collapsible">{{ item.label }}</span>
          </nuxt-link>
        </template>
        <template v-if="universeEnabled" #footer>
          <app-button
            class="shell__universe"
            :href="universeUrl"
            :variant="ButtonVariant.SECONDARY"
          >
            <span aria-hidden="true">✦</span> {{ labels.universe }}
          </app-button>
        </template>
      </app-nav-rail>
    </div>
    <div class="shell__main">
      <shell-topbar />
      <main id="main" class="shell__content" tabindex="-1">
        <slot />
      </main>
      <div class="shell__footer">
        <app-footer>
          {{ copyright }}
          <template #end>
            <nav class="shell__footer-links" :aria-label="labels.links">
              <text-link v-for="link in footerLinks" :key="link.section" :to="link.href">
                {{ link.label }}
              </text-link>
            </nav>
          </template>
        </app-footer>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ShellTopbar, TextLink } from '~/components';
import { useContentBundle, useShellNav } from '~/composables';
import { Section } from '~/model';
import { computed } from 'vue';
import type { DefaultLayoutSlots } from '~/model';

import { AppButton, AppFooter, AppNavRail, ButtonVariant } from '@shared/ui';

defineSlots<DefaultLayoutSlots>();

const { t } = useI18n();
const { currentSection, railItems, getLocalizedPath } = useShellNav();
const { universeUrl, universeEnabled } = useRuntimeConfig().public;
const { data: content } = await useContentBundle();

const year = new Date().getFullYear();

const labels = computed(() => ({
  skipLink: t('site.skipLink'),
  label: t('nav.label'),
  brandSub: t('site.brandSub'),
  universe: t('actions.universe'),
  links: t('footer.links'),
}));

const profileName = computed(() => content.value?.profile.name ?? '');
const copyright = computed(() => t('footer.copyright', { year, name: profileName.value }));
const homePath = computed(() => getLocalizedPath(Section.HOME));
const railCurrentId = computed(() => currentSection.value ?? '');

const footerLinks = computed(() =>
  [Section.ABOUT, Section.RESUME, Section.CONTACT].map((section) => ({
    section,
    label: t(`nav.${section}`),
    href: getLocalizedPath(section),
  })),
);

function getAriaCurrent(current: boolean): 'page' | undefined {
  return current ? 'page' : undefined;
}
</script>

<style scoped src="./default.css" />
