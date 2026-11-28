<template>
  <nuxt-link v-slot="{ href, navigate }" custom :to="to">
    <app-button
      v-bind="$attrs"
      :href="getHref(href)"
      :variant="variant"
      :size="size"
      :icon-only="iconOnly"
      @click="navigate"
    >
      <slot />
    </app-button>
  </nuxt-link>
</template>

<script setup lang="ts">
import { AppButton, ButtonSize, ButtonVariant } from '@shared/ui';

import type { ButtonLinkProps, ButtonLinkSlots } from './ButtonLink.types.ts';

/** `AppButton` that navigates inside the app (client-side routing, modifier-clicks kept). */
defineOptions({ inheritAttrs: false });

const {
  to,
  variant = ButtonVariant.PRIMARY,
  size = ButtonSize.MD,
  iconOnly = false,
} = defineProps<ButtonLinkProps>();

defineSlots<ButtonLinkSlots>();

/** `NuxtLink` gives no `href` for an unresolved route; fall back to the raw path. */
function getHref(href: string | null | undefined): string {
  return href ?? to;
}
</script>
