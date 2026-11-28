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
        <template #footer>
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

import { AppButton, AppFooter, AppNavRail, ButtonVariant } from '@shared/ui';

defineSlots<{ default(): unknown }>();

const { t } = useI18n();
const { currentSection, railItems, getLocalizedPath } = useShellNav();
const { universeUrl } = useRuntimeConfig().public;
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

<style scoped>
.shell {
  display: grid;
  grid-template-columns: 232px minmax(0, 1fr);
  min-height: 100vh;
}

.shell__skip {
  position: fixed;
  top: var(--dq-space-2);
  left: var(--dq-space-2);
  z-index: var(--dq-z-toast);
  padding: var(--dq-space-2) var(--dq-space-4);
  color: var(--dq-color-text-on-accent);
  background: var(--dq-color-accent-base);
  border-radius: var(--dq-radius-sm);
  transform: translateY(-200%);
}

.shell__skip:focus-visible {
  transform: none;
}

.shell__rail {
  position: sticky;
  top: 0;
  z-index: var(--dq-z-nav);
  height: 100vh;
}

.shell__brand {
  display: flex;
  gap: var(--dq-space-3);
  align-items: center;
  border-radius: var(--dq-radius-sm);
}

.shell__sigil {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 40px;
  height: 40px;
  font-size: var(--dq-font-size-xl);
  color: var(--dq-color-accent-base);
  background: linear-gradient(145deg, var(--dq-color-surface-raised), var(--dq-color-bg-deep));
  border: 1px solid color-mix(in srgb, var(--dq-color-accent-strong) 60%, transparent);
  border-radius: var(--dq-radius-md);
}

.shell__brand-text {
  display: grid;
  gap: var(--dq-space-1);
}

.shell__brand-name {
  font-size: var(--dq-font-size-xs);
  font-weight: var(--dq-font-weight-bold);
  text-transform: uppercase;
  letter-spacing: var(--dq-font-tracking-wide);
}

.shell__brand-sub {
  font-size: var(--dq-font-size-3xs);
  color: var(--dq-color-text-muted);
  text-transform: uppercase;
  letter-spacing: var(--dq-font-tracking-widest);
}

.shell__glyph {
  width: 20px;
  font-size: var(--dq-font-size-lg);
  line-height: 1;
  color: var(--dq-color-accent-strong);
  text-align: center;
}

.shell__universe {
  width: 100%;
}

.shell__main {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.shell__content {
  flex: 1;
  width: 100%;
  max-width: 1750px;
  padding: var(--dq-space-8) clamp(var(--dq-space-5), 3.7vw, var(--dq-space-16)) var(--dq-space-16);
  margin: 0 auto;
}

.shell__content:focus {
  outline: none;
}

.shell__footer {
  width: 100%;
  max-width: 1750px;
  padding: 0 clamp(var(--dq-space-5), 3.7vw, var(--dq-space-16)) var(--dq-space-6);
  margin: 0 auto;
}

.shell__footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dq-space-4);
}

/* Tablet: the rail collapses to glyphs; labels stay available to assistive tech. */
@media (width <= 1180px) {
  .shell {
    grid-template-columns: 72px minmax(0, 1fr);
  }

  .shell__collapsible {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    white-space: nowrap;
    clip-path: inset(50%);
  }

  .shell__brand {
    justify-content: center;
  }

  .shell__rail :deep(.app-nav-rail) {
    align-items: center;
    padding-inline: var(--dq-space-2);
  }

  .shell__rail :deep(.app-nav-rail__list) {
    width: 100%;
  }

  .shell__rail :deep(.app-nav-rail__link) {
    justify-content: center;
  }

  .shell__rail :deep(.app-nav-rail__footer) {
    display: none;
  }
}

/* Mobile: the rail becomes a horizontal strip above the top bar. */
@media (width <= 780px) {
  .shell {
    display: block;
  }

  .shell__rail {
    position: relative;
    height: auto;
  }

  .shell__rail :deep(.app-nav-rail) {
    flex-direction: row;
    gap: var(--dq-space-2);
    padding: var(--dq-space-2) var(--dq-space-3);
    overflow-x: auto;
    border-right: 0;
    border-bottom: 1px solid var(--dq-color-line-soft);
  }

  .shell__rail :deep(.app-nav-rail__brand) {
    padding: 0;
  }

  .shell__rail :deep(.app-nav-rail__list) {
    display: flex;
    flex: 1;
    gap: var(--dq-space-1);
    min-width: max-content;
  }

  .shell__rail :deep(.app-nav-rail__link) {
    padding: var(--dq-space-2) var(--dq-space-3);
  }

  .shell__sigil {
    width: 36px;
    height: 36px;
  }

  .shell__content {
    padding: var(--dq-space-5) var(--dq-space-4) var(--dq-space-12);
  }

  .shell__footer {
    padding-inline: var(--dq-space-4);
  }
}
</style>
