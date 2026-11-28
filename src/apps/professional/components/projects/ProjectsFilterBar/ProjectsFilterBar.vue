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

<style scoped>
.projects-filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dq-space-3);
  align-items: center;
}

.projects-filter-bar__filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dq-space-2);
}

.projects-filter-bar__filter {
  min-height: 40px;
  padding: var(--dq-space-2) var(--dq-space-4);
  font: inherit;
  font-size: var(--dq-font-size-sm);
  color: var(--dq-color-text-muted);
  cursor: pointer;
  background: transparent;
  border: 1px solid var(--dq-color-line-base);
  border-radius: var(--dq-radius-pill);
  transition:
    color var(--dq-motion-duration-fast) var(--dq-motion-easing-standard),
    border-color var(--dq-motion-duration-fast) var(--dq-motion-easing-standard),
    background-color var(--dq-motion-duration-fast) var(--dq-motion-easing-standard);
}

.projects-filter-bar__filter:hover {
  color: var(--dq-color-text-base);
  border-color: var(--dq-color-accent-base);
}

.projects-filter-bar__filter[aria-pressed='true'] {
  color: var(--dq-color-text-on-accent);
  background: var(--dq-color-accent-strong);
  border-color: var(--dq-color-accent-strong);
}

.projects-filter-bar__search {
  flex: 1 1 240px;
}

.projects-filter-bar__input {
  box-sizing: border-box;
  width: 100%;
  min-height: 40px;
  padding: var(--dq-space-2) var(--dq-space-4);
  font: inherit;
  font-size: var(--dq-font-size-sm);
  color: var(--dq-color-text-base);
  background: var(--dq-color-surface-base);
  border: 1px solid var(--dq-color-line-base);
  border-radius: var(--dq-radius-pill);
}

.projects-filter-bar__input::placeholder {
  color: var(--dq-color-text-faint);
}

.projects-filter-bar__input:hover {
  border-color: var(--dq-color-accent-base);
}
</style>
