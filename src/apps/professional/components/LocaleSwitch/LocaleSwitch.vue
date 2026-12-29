<template>
  <nav class="locale-switch" :aria-label="labels.label">
    <nuxt-link
      v-for="item in items"
      :key="item.code"
      class="locale-switch__link dq-touch-target"
      :to="item.path"
      :lang="item.code"
      :hreflang="item.code"
      :aria-current="item.ariaCurrent"
    >
      {{ item.shortName }}
      <span class="dq-visually-hidden">({{ item.name }})</span>
    </nuxt-link>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue';

/** Переключатель RU / EN с сохранением страницы; активная локаль помечена `aria-current`. */
const { t, locale, locales } = useI18n();
const switchLocalePath = useSwitchLocalePath();

const labels = computed(() => ({
  label: t('locale.label'),
}));

const items = computed(() =>
  locales.value.map(({ code, name }) => ({
    code,
    name: name ?? code,
    shortName: code.toUpperCase(),
    path: switchLocalePath(code),
    ariaCurrent: code === locale.value ? ('true' as const) : undefined,
  })),
);
</script>

<style scoped src="./LocaleSwitch.css" />
