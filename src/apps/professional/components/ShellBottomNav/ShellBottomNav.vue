<template>
  <div class="shell-bottom-nav">
    <nav class="shell-bottom-nav__bar" :aria-label="labels.nav">
      <nuxt-link
        v-for="item in barItems"
        :key="item.id"
        class="shell-bottom-nav__item"
        :to="item.href"
        :aria-current="getAriaCurrent(item)"
      >
        <app-icon v-if="item.icon" :name="item.icon" />
        <span>{{ item.label }}</span>
      </nuxt-link>
      <button
        type="button"
        class="shell-bottom-nav__item"
        :class="moreClasses"
        aria-haspopup="dialog"
        :aria-expanded="isMoreOpen"
        @click="openMore"
      >
        <app-icon :name="IconName.MORE" />
        <span>{{ labels.more }}</span>
      </button>
    </nav>
    <app-dialog
      v-model:open="isMoreOpen"
      class="shell-bottom-nav__sheet"
      :title="labels.more"
      :close-label="labels.close"
      :placement="DialogPlacement.BOTTOM"
    >
      <ul class="shell-bottom-nav__list">
        <li v-for="item in moreItems" :key="item.id">
          <nuxt-link
            class="shell-bottom-nav__row"
            :to="item.href"
            :aria-current="getAriaCurrent(item)"
            @click="closeMore"
          >
            <app-icon v-if="item.icon" :name="item.icon" :size="22" />
            <span class="shell-bottom-nav__row-label">{{ item.label }}</span>
            <app-icon class="shell-bottom-nav__chevron" :name="IconName.CHEVRON" :size="18" />
          </nuxt-link>
        </li>
      </ul>
      <div class="shell-bottom-nav__row shell-bottom-nav__row--locale">
        <app-icon :name="IconName.GLOBE" :size="22" />
        <span class="shell-bottom-nav__row-label" aria-hidden="true">{{ labels.locale }}</span>
        <locale-switch />
      </div>
      <a v-if="spaceEnabled" class="shell-bottom-nav__space" :href="spaceUrl">
        <app-icon class="shell-bottom-nav__space-icon" :name="IconName.SPACE" />
        <span class="shell-bottom-nav__row-label">
          <span class="shell-bottom-nav__space-title">{{ labels.space }}</span>
          <span class="shell-bottom-nav__space-lead">{{ labels.spaceLead }}</span>
        </span>
        <app-icon class="shell-bottom-nav__chevron" :name="IconName.CHEVRON" :size="18" />
      </a>
    </app-dialog>
  </div>
</template>

<script setup lang="ts">
import { useShellNav } from '~/composables';
import { computed, shallowRef, watch } from 'vue';

import { AppDialog, AppIcon, DialogPlacement, IconName } from '@shared/ui';
import type { NavItem } from '@shared/ui';

import { LocaleSwitch } from '../LocaleSwitch';

/**
 * Навигация на телефоне: панель у нижнего края с путём рекрутера и лист «Ещё» с остальными
 * разделами, языком и входом в Space. Фокус листа и его возврат на кнопку ведёт `<dialog>`.
 */
const { t } = useI18n();
const route = useRoute();
const { currentSection, barItems, moreItems } = useShellNav();
const { spaceUrl, spaceEnabled } = useRuntimeConfig().public;

const isMoreOpen = shallowRef(false);

const labels = computed(() => ({
  nav: t('nav.label'),
  more: t('nav.more'),
  close: t('nav.close'),
  locale: t('locale.title'),
  space: t('actions.spaceShort'),
  spaceLead: t('actions.spaceLead'),
}));

/** «Ещё» подсвечена, пока лист открыт или открыт раздел из него. */
const moreClasses = computed(() => ({
  'shell-bottom-nav__item--active': isMoreOpen.value || moreItems.value.some(checkCurrent),
}));

function checkCurrent(item: NavItem): boolean {
  return item.id === currentSection.value;
}

function getAriaCurrent(item: NavItem): 'page' | undefined {
  return checkCurrent(item) ? 'page' : undefined;
}

function openMore(): void {
  isMoreOpen.value = true;
}

function closeMore(): void {
  isMoreOpen.value = false;
}

// Смена языка и кнопка «Назад» тоже уводят со страницы: лист не должен остаться поверх новой.
watch(() => route.path, closeMore);
</script>

<style scoped src="./ShellBottomNav.css" />
