<template>
  <nav class="locale-switch" :aria-label="labels.label">
    <template v-for="item in items" :key="item.code">
      <span v-if="item.hasDivider" class="locale-switch__divider" aria-hidden="true">/</span>
      <nuxt-link
        class="locale-switch__link"
        :to="item.path"
        :lang="item.code"
        :hreflang="item.code"
        :aria-current="item.ariaCurrent"
      >
        {{ item.shortName }}
        <span class="dq-visually-hidden">({{ item.name }})</span>
      </nuxt-link>
    </template>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue';

/** RU / EN switch that keeps the current page; the active locale is marked with `aria-current`. */
const { t, locale, locales } = useI18n();
const switchLocalePath = useSwitchLocalePath();

const labels = computed(() => ({
  label: t('locale.label'),
}));

const items = computed(() =>
  locales.value.map(({ code, name }, index) => ({
    code,
    name: name ?? code,
    shortName: code.toUpperCase(),
    path: switchLocalePath(code),
    ariaCurrent: code === locale.value ? ('true' as const) : undefined,
    hasDivider: index > 0,
  })),
);
</script>

<style scoped>
.locale-switch {
  display: flex;
  gap: var(--dq-space-1);
  align-items: center;
  font-size: var(--dq-font-size-xs);
}

.locale-switch__divider {
  color: var(--dq-color-text-faint);
}

.locale-switch__link {
  padding: var(--dq-space-1);
  color: var(--dq-color-text-muted);
  border-radius: var(--dq-radius-sm);
}

.locale-switch__link:hover,
.locale-switch__link[aria-current='true'] {
  color: var(--dq-color-text-base);
}
</style>
