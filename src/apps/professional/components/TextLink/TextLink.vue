<template>
  <nuxt-link v-slot="{ href, navigate }" custom :to="to">
    <app-link :href="getHref(href)" :standalone="standalone" @click="navigate">
      <slot />
    </app-link>
  </nuxt-link>
</template>

<script setup lang="ts">
import { AppLink } from '@shared/ui';

import type { TextLinkProps, TextLinkSlots } from './TextLink.types.ts';

/** `AppLink`, ведущий внутри приложения (клиентская навигация, клики с модификаторами). */
const { to, standalone = false } = defineProps<TextLinkProps>();

defineSlots<TextLinkSlots>();

/** `NuxtLink` не отдаёт `href` для неразрешённого маршрута; тогда берём исходный путь. */
function getHref(href: string | null | undefined): string {
  return href ?? to;
}
</script>
