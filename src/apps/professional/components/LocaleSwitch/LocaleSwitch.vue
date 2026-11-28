<template>
  <nav class="locale-switch" :aria-label="t('locale.label')">
    <template v-for="(item, index) in items" :key="item.code">
      <span v-if="index > 0" class="locale-switch__divider" aria-hidden="true">/</span>
      <NuxtLink
        class="locale-switch__link"
        :to="item.path"
        :lang="item.code"
        :hreflang="item.code"
        :aria-current="item.current ? 'true' : undefined"
      >
        {{ item.code.toUpperCase() }}
        <span class="dq-visually-hidden">({{ item.name }})</span>
      </NuxtLink>
    </template>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue';

/** RU / EN switch that keeps the current page; the active locale is marked with `aria-current`. */
const { t, locale, locales } = useI18n();
const switchLocalePath = useSwitchLocalePath();

const items = computed(() =>
  locales.value.map(({ code, name }) => ({
    code,
    name: name ?? code,
    path: switchLocalePath(code),
    current: code === locale.value,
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
