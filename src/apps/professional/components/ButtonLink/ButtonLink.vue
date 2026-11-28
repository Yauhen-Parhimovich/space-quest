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

/** `AppButton` that navigates inside the app (client-side routing, modifier-clicks kept). */
defineOptions({ inheritAttrs: false });

const {
  to,
  variant = ButtonVariant.PRIMARY,
  size = ButtonSize.MD,
  iconOnly = false,
} = defineProps<{
  /** Localized app path. */
  to: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
}>();

defineSlots<{ default(): unknown }>();

/** `NuxtLink` gives no `href` for an unresolved route; fall back to the raw path. */
function getHref(href: string | null | undefined): string {
  return href ?? to;
}
</script>
