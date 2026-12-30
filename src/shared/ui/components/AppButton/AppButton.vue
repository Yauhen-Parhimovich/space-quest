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

import type { AppButtonProps, AppButtonSlots } from './AppButton.types.ts';

const {
  variant = ButtonVariant.PRIMARY,
  size = ButtonSize.MD,
  type = ButtonType.BUTTON,
  href,
  disabled = false,
  loading = false,
  iconOnly = false,
} = defineProps<AppButtonProps>();

defineSlots<AppButtonSlots>();

const isInactive = computed(() => disabled || loading);
// `undefined` убирает атрибут вместо рендера `aria-*="false"`.
const linkHref = computed(() => (isInactive.value ? undefined : href));
const ariaDisabled = computed(() => isInactive.value || undefined);
const ariaBusy = computed(() => loading || undefined);

const classes = computed(() => [
  'app-button',
  'dq-touch-target',
  `app-button--${variant}`,
  `app-button--${size}`,
  { 'app-button--icon-only': iconOnly, 'app-button--inactive': isInactive.value },
]);
</script>

<style scoped src="./AppButton.css" />
