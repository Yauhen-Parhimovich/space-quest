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

<style scoped>
.app-button {
  display: inline-flex;
  gap: var(--dq-space-2);
  align-items: center;
  justify-content: center;
  padding: var(--dq-space-3) var(--dq-space-5);
  font: inherit;
  font-size: var(--dq-font-size-sm);
  font-weight: var(--dq-font-weight-bold);
  line-height: var(--dq-font-leading-none);
  white-space: nowrap;
  cursor: pointer;
  border: 1px solid transparent;
  border-radius: var(--dq-radius-sm);
  transition:
    transform var(--dq-motion-duration-fast) var(--dq-motion-easing-standard),
    background var(--dq-motion-duration-fast) var(--dq-motion-easing-standard),
    border-color var(--dq-motion-duration-fast) var(--dq-motion-easing-standard);
}

.app-button:hover:not(.app-button--inactive) {
  transform: translateY(-2px);
}

.app-button--primary {
  color: var(--dq-color-text-on-accent);
  background: linear-gradient(135deg, var(--dq-color-accent-base), var(--dq-color-accent-strong));
  border-color: var(--dq-color-accent-base);
  box-shadow: var(--dq-shadow-md);
}

.app-button--secondary {
  color: var(--dq-color-accent-soft);
  background: var(--dq-color-surface-raised);
  border-color: var(--dq-color-accent-strong);
}

.app-button--quiet {
  color: var(--dq-color-text-base);
  background: var(--dq-color-surface-elevated);
  border-color: var(--dq-color-line-base);
}

.app-button--quiet:hover:not(.app-button--inactive) {
  background: var(--dq-color-surface-raised);
}

.app-button--sm {
  padding: var(--dq-space-2) var(--dq-space-3);
  font-size: var(--dq-font-size-xs);
}

.app-button--icon-only {
  min-width: 36px;
  min-height: 36px;
  padding: var(--dq-space-2);
}

.app-button--inactive {
  cursor: not-allowed;
  box-shadow: none;
  opacity: 0.55;
}

.app-button__spinner {
  width: 1em;
  height: 1em;
  border: 2px solid currentcolor;
  border-right-color: transparent;
  border-radius: var(--dq-radius-circle);
  animation: app-button-spin 0.8s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .app-button__spinner {
    animation-duration: 2.4s;
  }
}

@keyframes app-button-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
