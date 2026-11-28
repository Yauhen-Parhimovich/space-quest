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

<style scoped>
.app-link {
  text-decoration: underline;
  text-decoration-color: var(--dq-color-line-base);
  text-underline-offset: 0.25em;
  transition: text-decoration-color var(--dq-motion-duration-fast) var(--dq-motion-easing-standard);
}

.app-link:hover {
  text-decoration-color: currentcolor;
}

.app-link--accent {
  color: var(--dq-color-accent-base);
}

.app-link__mark {
  margin-left: 0.2em;
  font-size: 0.85em;
}
</style>
