<template>
  <a
    v-if="href"
    :class="classes"
    :href="linkHref"
    :aria-disabled="ariaDisabled"
    :aria-busy="ariaBusy"
  >
    <span v-if="loading" class="app-button__spinner" aria-hidden="true" />
    <slot />
  </a>
  <button v-else :class="classes" :type="type" :disabled="isInactive" :aria-busy="ariaBusy">
    <span v-if="loading" class="app-button__spinner" aria-hidden="true" />
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { ButtonSize, ButtonType, ButtonVariant } from '@shared/ui/model';

const {
  variant = ButtonVariant.PRIMARY,
  size = ButtonSize.MD,
  type = ButtonType.BUTTON,
  href,
  disabled = false,
  loading = false,
  iconOnly = false,
} = defineProps<{
  variant?: ButtonVariant;
  size?: ButtonSize;
  type?: ButtonType;
  /** Renders a link styled as a button; a disabled link loses its `href`. */
  href?: string;
  disabled?: boolean;
  loading?: boolean;
  /** Square button for a single glyph; give it an accessible name via `aria-label`. */
  iconOnly?: boolean;
}>();

defineSlots<{ default(): unknown }>();

const isInactive = computed(() => disabled || loading);
// `undefined` drops the attribute instead of rendering `aria-*="false"`.
const linkHref = computed(() => (isInactive.value ? undefined : href));
const ariaDisabled = computed(() => isInactive.value || undefined);
const ariaBusy = computed(() => loading || undefined);

const classes = computed(() => [
  'app-button',
  `app-button--${variant}`,
  `app-button--${size}`,
  { 'app-button--icon-only': iconOnly, 'app-button--inactive': isInactive.value },
]);
</script>

<style scoped src="./AppButton.css"></style>
