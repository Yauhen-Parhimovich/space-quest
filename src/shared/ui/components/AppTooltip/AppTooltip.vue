<template>
  <span
    class="app-tooltip"
    @mouseenter="show"
    @mouseleave="hide"
    @focusin="show"
    @focusout="hide"
    @keydown.esc="hide"
  >
    <slot :described-by="tooltipId" />
    <span :id="tooltipId" :class="bubbleClasses" :data-visible="visible" role="tooltip">
      {{ text }}
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed, shallowRef, useId } from 'vue';

import { TooltipPlacement } from '@shared/ui/model';

/**
 * Short hint on hover and keyboard focus; Esc dismisses it. Bind `describedBy` from the slot to
 * the trigger's `aria-describedby`. Never put essential or interactive content in a tooltip.
 */
const { text, placement = TooltipPlacement.TOP } = defineProps<{
  text: string;
  placement?: TooltipPlacement;
}>();

defineSlots<{ default(props: { describedBy: string }): unknown }>();

const tooltipId = useId();
const visible = shallowRef(false);

const bubbleClasses = computed(() => ['app-tooltip__bubble', `app-tooltip__bubble--${placement}`]);

function show(): void {
  visible.value = true;
}

function hide(): void {
  visible.value = false;
}
</script>

<style scoped>
.app-tooltip {
  position: relative;
  display: inline-flex;
}

.app-tooltip__bubble {
  position: absolute;
  left: 50%;
  z-index: var(--dq-z-overlay);
  visibility: hidden;
  width: max-content;
  max-width: 260px;
  padding: var(--dq-space-2) var(--dq-space-3);
  font-size: var(--dq-font-size-xs);
  line-height: var(--dq-font-leading-normal);
  color: var(--dq-color-text-base);
  pointer-events: none;
  background: var(--dq-color-surface-raised);
  border: 1px solid var(--dq-color-line-base);
  border-radius: var(--dq-radius-xs);
  box-shadow: var(--dq-shadow-sm);
  opacity: 0;
  transform: translateX(-50%);
  transition: opacity var(--dq-motion-duration-fast) var(--dq-motion-easing-standard);
}

.app-tooltip__bubble--top {
  bottom: calc(100% + var(--dq-space-2));
}

.app-tooltip__bubble--bottom {
  top: calc(100% + var(--dq-space-2));
}

.app-tooltip__bubble[data-visible='true'] {
  visibility: visible;
  opacity: 1;
}
</style>
