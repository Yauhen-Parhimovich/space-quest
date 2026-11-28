<template>
  <header class="shell-topbar">
    <p class="shell-topbar__trail">
      <span class="shell-topbar__code">DQ / 02</span>
      <span>{{ labels.mode }}</span>
      <template v-if="sectionLabel">
        <span aria-hidden="true">/</span>
        <span>{{ sectionLabel }}</span>
      </template>
    </p>
    <div class="shell-topbar__actions">
      <locale-switch class="shell-topbar__locale" />
      <button-link
        v-for="action in iconActions"
        :key="action.section"
        :to="action.href"
        :variant="ButtonVariant.QUIET"
        :size="ButtonSize.SM"
        icon-only
        :aria-label="action.label"
        :title="action.label"
      >
        <span class="shell-topbar__glyph" aria-hidden="true">{{ action.glyph }}</span>
      </button-link>
      <app-button :href="universeUrl" :variant="ButtonVariant.SECONDARY" :size="ButtonSize.SM">
        <span aria-hidden="true">◉</span> {{ labels.universeShort }}
      </app-button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useShellNav } from '~/composables';
import { Section } from '~/model';
import { computed } from 'vue';

import { AppButton, ButtonSize, ButtonVariant } from '@shared/ui';

import { ButtonLink } from '../ButtonLink';
import { LocaleSwitch } from '../LocaleSwitch';

/** Sticky top bar: location trail, language switch, resume / contact shortcuts and the Universe CTA. */
const { t } = useI18n();
const { currentSection, getLocalizedPath } = useShellNav();
const { universeUrl } = useRuntimeConfig().public;

const labels = computed(() => ({
  mode: t('site.mode'),
  universeShort: t('actions.universeShort'),
}));
const sectionLabel = computed(() =>
  currentSection.value === undefined ? '' : t(`nav.${currentSection.value}`),
);

const iconActions = computed(() => [
  {
    section: Section.RESUME,
    glyph: '▤',
    label: t('nav.resume'),
    href: getLocalizedPath(Section.RESUME),
  },
  {
    section: Section.CONTACT,
    glyph: '✉',
    label: t('nav.contact'),
    href: getLocalizedPath(Section.CONTACT),
  },
]);
</script>

<style scoped>
.shell-topbar {
  position: sticky;
  top: 0;
  z-index: var(--dq-z-sticky);
  display: flex;
  gap: var(--dq-space-4);
  align-items: center;
  justify-content: space-between;
  min-height: 70px;
  padding: var(--dq-space-3) clamp(var(--dq-space-4), 3.5vw, var(--dq-space-16));
  background: color-mix(in srgb, var(--dq-color-bg-base) 88%, transparent);
  border-bottom: 1px solid var(--dq-color-line-soft);
  backdrop-filter: blur(18px);
}

.shell-topbar__trail {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dq-space-2);
  font-size: var(--dq-font-size-2xs);
  color: var(--dq-color-text-muted);
  text-transform: uppercase;
  letter-spacing: var(--dq-font-tracking-widest);
}

.shell-topbar__code {
  font-weight: var(--dq-font-weight-semibold);
  color: var(--dq-color-accent-base);
}

.shell-topbar__glyph {
  font-size: var(--dq-font-size-lg);
  line-height: 1;
}

.shell-topbar__actions {
  display: flex;
  gap: var(--dq-space-3);
  align-items: center;
}

@media (width <= 780px) {
  .shell-topbar {
    min-height: 55px;
    padding-inline: var(--dq-space-4);
  }

  .shell-topbar__actions {
    gap: var(--dq-space-2);
  }
}

@media (width <= 430px) {
  .shell-topbar__trail {
    display: none;
  }

  .shell-topbar {
    justify-content: flex-end;
  }
}
</style>
