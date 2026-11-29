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
      <app-button
        v-if="universeEnabled"
        :href="universeUrl"
        :variant="ButtonVariant.SECONDARY"
        :size="ButtonSize.SM"
      >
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

/** Липкая верхняя панель: хлебные крошки, язык, ссылки на резюме / контакты и CTA Universe. */
const { t } = useI18n();
const { currentSection, getLocalizedPath } = useShellNav();
const { universeUrl, universeEnabled } = useRuntimeConfig().public;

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

<style scoped src="./ShellTopbar.css" />
