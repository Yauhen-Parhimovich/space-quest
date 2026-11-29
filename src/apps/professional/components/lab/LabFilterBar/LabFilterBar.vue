<template>
  <div class="lab-filter-bar" role="group" :aria-label="labels.label">
    <button
      v-for="option in LAB_FILTERS"
      :key="option"
      type="button"
      class="lab-filter-bar__filter"
      :aria-pressed="checkSelected(option)"
      :disabled="disabled"
      @click="handleFilterSelect(option)"
    >
      {{ getFilterLabel(option) }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { LAB_FILTERS } from '~/model';
import { computed } from 'vue';
import type { LabFilter } from '~/model';

import type { LabFilterBarProps } from './LabFilterBar.types.ts';

/** Фильтр каталога лаборатории по статусу записи. */
const { disabled = false } = defineProps<LabFilterBarProps>();

const filter = defineModel<LabFilter>('filter', { required: true });

const { t } = useI18n();

const labels = computed(() => ({ label: t('lab.filters.label') }));

function checkSelected(option: LabFilter): boolean {
  return option === filter.value;
}

function getFilterLabel(option: LabFilter): string {
  return t(`lab.filters.${option}`);
}

function handleFilterSelect(option: LabFilter): void {
  filter.value = option;
}
</script>

<style scoped src="./LabFilterBar.css" />
