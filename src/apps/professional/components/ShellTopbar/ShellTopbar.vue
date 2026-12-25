<template>
  <header class="shell-topbar">
    <p class="shell-topbar__trail">{{ sectionLabel }}</p>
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
        v-if="spaceEnabled"
        :href="spaceUrl"
        :variant="ButtonVariant.SECONDARY"
        :size="ButtonSize.SM"
      >
        <span aria-hidden="true">◉</span> {{ labels.spaceShort }}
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

/** Липкая верхняя панель: текущий раздел, язык, ссылки на резюме / контакты и CTA Space. */
const { t } = useI18n();
const { currentSection, getLocalizedPath } = useShellNav();
const { spaceUrl, spaceEnabled } = useRuntimeConfig().public;

const labels = computed(() => ({
  spaceShort: t('actions.spaceShort'),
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
