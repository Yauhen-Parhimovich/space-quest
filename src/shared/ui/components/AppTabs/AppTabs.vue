<template>
  <div class="app-tabs">
    <div
      ref="list"
      class="app-tabs__list"
      role="tablist"
      :aria-label="label"
      @keydown="handleKeydown"
    >
      <button
        v-for="tab in tabs"
        :id="getTabId(tab.id)"
        :key="tab.id"
        :class="getTabClasses(tab.id)"
        type="button"
        role="tab"
        :aria-selected="checkActive(tab.id)"
        :aria-controls="getControls(tab.id)"
        :tabindex="getTabIndex(tab.id)"
        @click="handleTabClick(tab.id)"
      >
        {{ tab.label }}
      </button>
    </div>
    <div :id="panelId" class="app-tabs__panel" role="tabpanel" :aria-labelledby="getTabId(active)">
      <slot :active-id="active" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useId, useTemplateRef } from 'vue';

import type { TabItem } from '@shared/ui/model';

/**
 * WAI-ARIA tabs with automatic activation: arrows move and select, Home/End jump to the ends.
 * The selected id is a `v-model`; bind it to `useHashModel` for deep links (`#engineering`).
 */
const { tabs, label } = defineProps<{
  tabs: readonly TabItem[];
  /** Accessible name of the tab list. */
  label: string;
}>();

defineSlots<{ default(props: { activeId: string }): unknown }>();

const active = defineModel<string>({ required: true });

const list = useTemplateRef<HTMLElement>('list');
const baseId = useId();
const panelId = `${baseId}-panel`;

function getTabId(id: string): string {
  return `${baseId}-tab-${id}`;
}

function checkActive(id: string): boolean {
  return id === active.value;
}

function getTabClasses(id: string): Array<string | Record<string, boolean>> {
  return ['app-tabs__tab', { 'app-tabs__tab--active': checkActive(id) }];
}

/** Only the selected tab points at the shared panel. */
function getControls(id: string): string | undefined {
  return checkActive(id) ? panelId : undefined;
}

/** Roving tabindex: the selected tab is the single tab stop of the list. */
function getTabIndex(id: string): number {
  return checkActive(id) ? 0 : -1;
}

function selectTab(id: string): void {
  active.value = id;
}

function handleTabClick(id: string): void {
  selectTab(id);
}

function getTargetIndex(key: string, current: number): number | undefined {
  const last = tabs.length - 1;
  switch (key) {
    case 'ArrowRight':
      return current >= last ? 0 : current + 1;
    case 'ArrowLeft':
      return current <= 0 ? last : current - 1;
    case 'Home':
      return 0;
    case 'End':
      return last;
    default:
      return undefined;
  }
}

function handleKeydown(event: KeyboardEvent): void {
  const current = tabs.findIndex((tab) => tab.id === active.value);
  const target = getTargetIndex(event.key, current);
  const tab = target === undefined ? undefined : tabs[target];
  if (!tab) {
    return;
  }
  event.preventDefault();
  selectTab(tab.id);
  list.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[target ?? 0]?.focus();
}
</script>

<style scoped>
.app-tabs__list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dq-space-2);
}

.app-tabs__tab {
  padding: var(--dq-space-3) var(--dq-space-4);
  font: inherit;
  font-size: var(--dq-font-size-sm);
  color: var(--dq-color-text-muted);
  cursor: pointer;
  background: var(--dq-color-surface-base);
  border: 1px solid var(--dq-color-line-base);
  border-radius: var(--dq-radius-xs);
  transition:
    color var(--dq-motion-duration-fast) var(--dq-motion-easing-standard),
    border-color var(--dq-motion-duration-fast) var(--dq-motion-easing-standard);
}

.app-tabs__tab:hover {
  color: var(--dq-color-text-base);
}

.app-tabs__tab--active {
  color: var(--dq-color-accent-soft);
  background: color-mix(in srgb, var(--dq-color-accent-strong) 22%, var(--dq-color-bg-base));
  border-color: var(--dq-color-accent-strong);
}

.app-tabs__panel {
  margin-top: var(--dq-space-5);
}
</style>
