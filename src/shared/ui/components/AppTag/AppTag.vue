<template>
  <span :class="classes"><slot /></span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { Tone } from '@shared/ui/model';

/** Short label for technologies and topics. For publication status use `AppStatusBadge`. */
const { tone = Tone.NEUTRAL } = defineProps<{ tone?: Tone }>();

defineSlots<{ default(): unknown }>();

const classes = computed(() => ['app-tag', `app-tag--${tone}`]);
</script>

<style scoped>
.app-tag {
  display: inline-flex;
  align-items: center;
  padding: 6px 10px;
  font-size: var(--dq-font-size-2xs);
  line-height: var(--dq-font-leading-normal);
  color: var(--app-tag-text);
  white-space: nowrap;
  background: var(--app-tag-bg);
  border: 1px solid var(--app-tag-line);
  border-radius: var(--dq-radius-xs);
}

.app-tag--neutral {
  --app-tag-text: var(--dq-color-text-muted);
  --app-tag-bg: var(--dq-color-surface-elevated);
  --app-tag-line: var(--dq-color-line-base);
}

.app-tag--accent {
  --app-tag-text: var(--dq-color-accent-soft);
  --app-tag-bg: color-mix(in srgb, var(--dq-color-accent-strong) 14%, var(--dq-color-bg-base));
  --app-tag-line: color-mix(in srgb, var(--dq-color-accent-strong) 55%, transparent);
}

.app-tag--success {
  --app-tag-text: var(--dq-color-status-success);
  --app-tag-bg: color-mix(in srgb, var(--dq-color-status-success) 10%, var(--dq-color-bg-base));
  --app-tag-line: color-mix(in srgb, var(--dq-color-status-success) 40%, transparent);
}

.app-tag--planned {
  --app-tag-text: var(--dq-color-accent-base);
  --app-tag-bg: var(--dq-color-surface-base);
  --app-tag-line: color-mix(in srgb, var(--dq-color-accent-base) 40%, transparent);

  border-style: dashed;
}

.app-tag--danger {
  --app-tag-text: var(--dq-color-status-danger);
  --app-tag-bg: color-mix(in srgb, var(--dq-color-status-danger) 10%, var(--dq-color-bg-base));
  --app-tag-line: color-mix(in srgb, var(--dq-color-status-danger) 40%, transparent);
}
</style>
