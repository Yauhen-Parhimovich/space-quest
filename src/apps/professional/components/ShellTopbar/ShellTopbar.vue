<template>
  <header class="shell-topbar">
    <p class="shell-topbar__trail">
      <span class="shell-topbar__sigil" aria-hidden="true">⬡</span>
      {{ sectionLabel }}
    </p>
    <div class="shell-topbar__actions">
      <locale-switch class="shell-topbar__wide" />
      <button-link
        v-for="action in iconActions"
        :key="action.section"
        class="shell-topbar__wide"
        :to="action.href"
        :variant="ButtonVariant.QUIET"
        :size="ButtonSize.SM"
        icon-only
        :aria-label="action.label"
        :title="action.label"
      >
        <app-icon :name="action.icon" :size="20" />
      </button-link>
      <app-button
        v-if="spaceEnabled"
        class="shell-topbar__wide"
        :href="spaceUrl"
        :variant="ButtonVariant.SECONDARY"
        :size="ButtonSize.SM"
      >
        <app-icon :name="IconName.SPACE" :size="18" />
        {{ labels.spaceShort }}
      </app-button>
      <button-link
        class="shell-topbar__write"
        :to="contactPath"
        :variant="ButtonVariant.QUIET"
        :size="ButtonSize.SM"
      >
        <app-icon :name="IconName.CONTACT" :size="18" />
        {{ labels.write }}
      </button-link>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useShellNav } from '~/composables';
import { Section } from '~/model';
import { computed } from 'vue';

import { AppButton, AppIcon, ButtonSize, ButtonVariant, IconName } from '@shared/ui';

import { ButtonLink } from '../ButtonLink';
import { LocaleSwitch } from '../LocaleSwitch';

/**
 * Липкая верхняя панель: текущий раздел, язык, ссылки на резюме / контакты и CTA Space.
 * На телефоне остаются раздел и «Написать», остальное уходит в нижнюю панель и лист «Ещё».
 */
const { t } = useI18n();
const { currentSection, getLocalizedPath } = useShellNav();
const { spaceUrl, spaceEnabled } = useRuntimeConfig().public;

const labels = computed(() => ({
  spaceShort: t('actions.spaceShort'),
  write: t('actions.write'),
}));
const sectionLabel = computed(() =>
  currentSection.value === undefined ? '' : t(`nav.${currentSection.value}`),
);

const contactPath = computed(() => getLocalizedPath(Section.CONTACT));

const iconActions = computed(() => [
  {
    section: Section.RESUME,
    icon: IconName.RESUME,
    label: t('nav.resume'),
    href: getLocalizedPath(Section.RESUME),
  },
  {
    section: Section.CONTACT,
    icon: IconName.CONTACT,
    label: t('nav.contact'),
    href: contactPath.value,
  },
]);
</script>

<style scoped src="./ShellTopbar.css" />
