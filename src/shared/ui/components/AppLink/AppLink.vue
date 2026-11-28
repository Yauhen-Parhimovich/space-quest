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

/**
 * Text link. Router links in apps reuse its look via
 * `<RouterLink custom v-slot="{ href, navigate }"><AppLink :href="href" @click="navigate">`.
 */
const {
  href,
  external = false,
  accent = false,
  externalLabel = 'откроется в новой вкладке',
} = defineProps<{
  href: string;
  /** Forces a new tab; absolute `http(s)` URLs open in one anyway. */
  external?: boolean;
  accent?: boolean;
  externalLabel?: string;
}>();

defineSlots<{ default(): unknown }>();

const isExternal = computed(() => external || /^https?:\/\//.test(href));
const classes = computed(() => ['app-link', { 'app-link--accent': accent }]);
const target = computed(() => (isExternal.value ? '_blank' : undefined));
const rel = computed(() => (isExternal.value ? 'noopener noreferrer' : undefined));
</script>

<style scoped src="./AppLink.css"></style>
