<template>
  <nuxt-link v-slot="{ href, navigate }" custom :to="to">
    <app-link :href="getHref(href)" @click="navigate"><slot /></app-link>
  </nuxt-link>
</template>

<script setup lang="ts">
import { AppLink } from '@shared/ui';

/** `AppLink` that navigates inside the app (client-side routing, modifier-clicks kept). */
const { to } = defineProps<{
  /** Localized app path. */
  to: string;
}>();

defineSlots<{ default(): unknown }>();

/** `NuxtLink` gives no `href` for an unresolved route; fall back to the raw path. */
function getHref(href: string | null | undefined): string {
  return href ?? to;
}
</script>
