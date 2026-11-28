<template>
  <span :class="classes">
    <span class="app-status-badge__dot" aria-hidden="true" />
    <slot />
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { Tone } from '@shared/ui/model';

/**
 * Status of a material (`DEMO`, `SYNTHETIC`, `PLANNED`, …). The text carries the meaning;
 * the dot color only repeats it, so the badge never relies on color alone.
 */
const { tone = Tone.NEUTRAL } = defineProps<{ tone?: Tone }>();

defineSlots<{ default(): unknown }>();

const classes = computed(() => ['app-status-badge', `app-status-badge--${tone}`]);
</script>

<style scoped>
.app-status-badge {
  display: inline-flex;
  gap: var(--dq-space-2);
  align-items: center;
  font-family: var(--dq-font-family-mono);
  font-size: var(--dq-font-size-2xs);
  line-height: var(--dq-font-leading-normal);
  color: var(--dq-color-text-muted);
  text-transform: uppercase;
  letter-spacing: var(--dq-font-tracking-wide);
  white-space: nowrap;
}

.app-status-badge__dot {
  flex-shrink: 0;
  width: 7px;
  height: 7px;
  background: var(--app-status-badge-dot, var(--dq-color-text-faint));
  border-radius: var(--dq-radius-circle);
}

.app-status-badge--accent {
  --app-status-badge-dot: var(--dq-color-accent-base);
}

.app-status-badge--success {
  --app-status-badge-dot: var(--dq-color-status-success);
}

.app-status-badge--planned .app-status-badge__dot {
  background: transparent;
  border: 1px solid var(--dq-color-accent-base);
}

.app-status-badge--danger {
  --app-status-badge-dot: var(--dq-color-status-danger);
}
</style>
