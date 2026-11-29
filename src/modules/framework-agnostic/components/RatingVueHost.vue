<template>
  <dq-rating
    :value="value"
    :label="label"
    :leaky="leaky"
    :scope.prop="scope"
    @dq-rate="handleRate"
  />
</template>

<script setup lang="ts">
import { defineRatingElement } from '../element';
import type { RatingChangeEvent } from '../model';
import type { RatingVueHostEmits, RatingVueHostProps } from './RatingVueHost.types.ts';

/** Vue-хост: тот же `<dq-rating>`, свойства — через биндинги, событие — через `@dq-rate`. */
const { value, label, leaky, scope } = defineProps<RatingVueHostProps>();
const emit = defineEmits<RatingVueHostEmits>();

defineRatingElement();

function handleRate(event: RatingChangeEvent): void {
  emit('rate', event.detail);
}
</script>
