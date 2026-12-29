<template>
  <a :class="classes" :href="href" :target="target" :rel="rel">
    <slot />
    <template v-if="isExternal">
      <span class="app-link__mark" aria-hidden="true">↗</span>
      <span class="dq-visually-hidden">({{ externalLabel }})</span>
    </template>
  </a>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { AppLinkProps, AppLinkSlots } from './AppLink.types.ts';

/**
 * Текстовая ссылка. Router-ссылки в приложениях переиспользуют её вид через
 * `<RouterLink custom v-slot="{ href, navigate }"><AppLink :href="href" @click="navigate">`.
 */
const {
  href,
  external = false,
  accent = false,
  standalone = false,
  externalLabel = 'откроется в новой вкладке',
} = defineProps<AppLinkProps>();

defineSlots<AppLinkSlots>();

const isExternal = computed(() => external || /^https?:\/\//.test(href));
const classes = computed(() => [
  'app-link',
  { 'app-link--accent': accent, 'app-link--standalone': standalone },
]);
const target = computed(() => (isExternal.value ? '_blank' : undefined));
const rel = computed(() => (isExternal.value ? 'noopener noreferrer' : undefined));
</script>

<style scoped src="./AppLink.css" />
