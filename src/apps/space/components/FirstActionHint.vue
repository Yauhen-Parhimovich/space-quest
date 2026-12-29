<template>
  <div class="first-action-hint" role="status">
    <div v-if="shown" class="first-action-hint__panel" data-scene-hud>
      <p class="first-action-hint__text">{{ labels.hint }}</p>
      <button
        class="first-action-hint__close"
        type="button"
        :aria-label="labels.hintClose"
        @click="handleDismiss"
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { useSpaceContext } from '../composables';
import type { FirstActionHintEmits, FirstActionHintProps } from './FirstActionHint.types.ts';

/**
 * Подсказка первого действия на карте (GDD §1.4, макет 10.D3) вместо обучения. Область `status`
 * в DOM всегда, меняется содержимое — так подсказку объявит скринридер.
 */
defineProps<FirstActionHintProps>();
const emit = defineEmits<FirstActionHintEmits>();

const { texts } = useSpaceContext();

const labels = computed(() => texts.onboarding);

function handleDismiss(): void {
  emit('dismiss');
}
</script>

<style scoped src="./FirstActionHint.css" />
