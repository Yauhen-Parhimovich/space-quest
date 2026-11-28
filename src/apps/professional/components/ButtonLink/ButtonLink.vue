<template>
  <NuxtLink v-slot="{ href, navigate }" custom :to="to">
    <AppButton
      v-bind="$attrs"
      :href="href ?? to"
      :variant="variant"
      :size="size"
      :icon-only="iconOnly"
      @click="navigate"
    >
      <slot />
    </AppButton>
  </NuxtLink>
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
</script>
