<template>
  <nuxt-link v-slot="{ href, navigate }" custom :to="to">
    <app-link :href="getHref(href)" @click="navigate"><slot /></app-link>
  </nuxt-link>
</template>

<script setup lang="ts">
import { AppLink } from '@shared/ui';

import type { TextLinkProps, TextLinkSlots } from './TextLink.types.ts';

/** `AppLink`, ведущий внутри приложения (клиентская навигация, клики с модификаторами). */
const { to } = defineProps<TextLinkProps>();

defineSlots<TextLinkSlots>();

/** `NuxtLink` не отдаёт `href` для неразрешённого маршрута; тогда берём исходный путь. */
function getHref(href: string | null | undefined): string {
  return href ?? to;
}
</script>
