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

import type { AppTooltipProps, AppTooltipSlots } from './AppTooltip.types.ts';

/**
 * Short hint on hover and keyboard focus; Esc dismisses it. Bind `describedBy` from the slot to
 * the trigger's `aria-describedby`. Never put essential or interactive content in a tooltip.
 */
const { text, placement = TooltipPlacement.TOP } = defineProps<AppTooltipProps>();

defineSlots<AppTooltipSlots>();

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

<style scoped src="./AppTooltip.css" />
