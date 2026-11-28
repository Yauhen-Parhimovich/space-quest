<template>
  <form class="projects-filter-bar" role="search" @submit.prevent>
    <div class="projects-filter-bar__filters" role="group" :aria-label="labels.label">
      <button
        v-for="option in CASE_FILTERS"
        :key="option"
        type="button"
        class="projects-filter-bar__filter"
        :aria-pressed="checkSelected(option)"
        :disabled="disabled"
        @click="handleFilterSelect(option)"
      >
        {{ getFilterLabel(option) }}
      </button>
    </div>
    <label class="projects-filter-bar__search">
      <span class="dq-visually-hidden">{{ labels.searchLabel }}</span>
      <input
        v-model="search"
        class="projects-filter-bar__input"
        type="search"
        :disabled="disabled"
        enterkeyhint="search"
        :placeholder="labels.placeholder"
      />
    </label>
  </form>
</template>

<script setup lang="ts">
import { CASE_FILTERS } from '~/model';
import { computed } from 'vue';
import type { CaseFilter } from '~/model';

/** Kind filter and full-text search of the catalogue; results update as you type. */
const { disabled = false } = defineProps<{
  /** Blocks input until the page can react to it (before hydration). */
  disabled?: boolean;
}>();

const filter = defineModel<CaseFilter>('filter', { required: true });
const search = defineModel<string>('search', { required: true });

const { t } = useI18n();

const labels = computed(() => ({
  label: t('projects.filters.label'),
  searchLabel: t('projects.search.label'),
  placeholder: t('projects.search.placeholder'),
}));

function checkSelected(option: CaseFilter): boolean {
  return option === filter.value;
}

function getFilterLabel(option: CaseFilter): string {
  return t(`projects.filters.${option}`);
}

function handleFilterSelect(option: CaseFilter): void {
  filter.value = option;
}
</script>

<style scoped src="./ProjectsFilterBar.css"></style>
