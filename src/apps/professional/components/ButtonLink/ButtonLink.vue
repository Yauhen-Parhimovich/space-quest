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

/** `AppButton`, ведущий внутри приложения (клиентская навигация, клики с модификаторами). */
defineOptions({ inheritAttrs: false });

const {
  to,
  variant = ButtonVariant.PRIMARY,
  size = ButtonSize.MD,
  iconOnly = false,
} = defineProps<ButtonLinkProps>();

defineSlots<ButtonLinkSlots>();

/** `NuxtLink` не отдаёт `href` для неразрешённого маршрута; тогда берём исходный путь. */
function getHref(href: string | null | undefined): string {
  return href ?? to;
}
</script>
