<template>
  <details ref="root" class="expertise-growth" :open="isOpen" @toggle="handleToggle">
    <summary class="expertise-growth__summary dq-heading-sm">{{ labels.title }}</summary>
    <expertise-index class="expertise-growth__list" :areas="areas" />
  </details>
</template>

<script setup lang="ts">
import { computed, nextTick, shallowRef, useTemplateRef, watch } from 'vue';

import { ExpertiseIndex } from '../ExpertiseIndex';
import type { ExpertiseGrowthProps } from './ExpertiseGrowth.types.ts';

/** Зоны развития: по умолчанию свёрнуты. Нативный `details` раскрывается и без JavaScript. */
const { areas, target } = defineProps<ExpertiseGrowthProps>();

const { t } = useI18n();

const root = useTemplateRef<HTMLDetailsElement>('root');
const isOpen = shallowRef(false);

const labels = computed(() => ({ title: t('expertise.growth.title') }));

function handleToggle(): void {
  isOpen.value = root.value?.open ?? false;
}

watch(
  () => target,
  async (id) => {
    if (id === '') {
      return;
    }
    isOpen.value = true;
    await nextTick();
    root.value?.scrollIntoView();
  },
);
</script>

<style scoped src="./ExpertiseGrowth.css" />
