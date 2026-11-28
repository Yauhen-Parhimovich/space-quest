<template>
  <nav :class="classes" :aria-label="label">
    <div v-if="slots.brand" class="app-nav-rail__brand"><slot name="brand" /></div>
    <ul class="app-nav-rail__list">
      <li v-for="item in items" :key="item.id">
        <slot
          name="link"
          :item="item"
          :current="checkCurrent(item)"
          link-class="app-nav-rail__link"
        >
          <a
            class="app-nav-rail__link"
            :href="item.href"
            :aria-current="getAriaCurrent(item)"
            :title="getTitle(item)"
          >
            <span v-if="item.glyph" class="app-nav-rail__glyph" aria-hidden="true">
              {{ item.glyph }}
            </span>
            <span :class="labelClasses">{{ item.label }}</span>
          </a>
        </slot>
      </li>
    </ul>
    <div v-if="slots.footer" class="app-nav-rail__footer"><slot name="footer" /></div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { NavItem } from '@shared/ui/model';

/**
 * Vertical primary navigation. `compact` keeps glyphs only (Universe). Apps render router links
 * through the `link` slot, applying `linkClass` and `aria-current` themselves.
 */
const {
  items,
  currentId,
  label = 'Основная навигация',
  compact = false,
} = defineProps<{
  items: readonly NavItem[];
  currentId?: string;
  label?: string;
  compact?: boolean;
}>();

const slots = defineSlots<{
  brand?(): unknown;
  footer?(): unknown;
  link?(props: { item: NavItem; current: boolean; linkClass: string }): unknown;
}>();

const classes = computed(() => ['app-nav-rail', { 'app-nav-rail--compact': compact }]);
const labelClasses = computed(() => ({ 'dq-visually-hidden': compact }));

function checkCurrent(item: NavItem): boolean {
  return item.id === currentId;
}

function getAriaCurrent(item: NavItem): 'page' | undefined {
  return checkCurrent(item) ? 'page' : undefined;
}

/** Compact rail hides labels, so the native tooltip names the glyph. */
function getTitle(item: NavItem): string | undefined {
  return compact ? item.label : undefined;
}
</script>

<style scoped>
.app-nav-rail {
  display: flex;
  flex-direction: column;
  gap: var(--dq-space-4);
  height: 100%;
  padding: var(--dq-space-6) var(--dq-space-3) var(--dq-space-4);
  background: var(--dq-color-bg-deep);
  border-right: 1px solid var(--dq-color-line-soft);
}

.app-nav-rail__brand {
  padding: 0 var(--dq-space-2) var(--dq-space-4);
}

.app-nav-rail__list {
  display: grid;
  gap: var(--dq-space-1);
  padding: 0;
  list-style: none;
}

.app-nav-rail__footer {
  padding-top: var(--dq-space-4);
  margin-top: auto;
  border-top: 1px solid var(--dq-color-line-soft);
}

:slotted(.app-nav-rail__link),
.app-nav-rail__link {
  display: flex;
  gap: var(--dq-space-3);
  align-items: center;
  padding: var(--dq-space-3);
  font-size: var(--dq-font-size-sm);
  color: var(--dq-color-text-muted);
  border: 1px solid transparent;
  border-radius: var(--dq-radius-sm);
  transition:
    color var(--dq-motion-duration-fast) var(--dq-motion-easing-standard),
    background var(--dq-motion-duration-fast) var(--dq-motion-easing-standard);
}

:slotted(.app-nav-rail__link:hover),
.app-nav-rail__link:hover {
  color: var(--dq-color-text-base);
  background: var(--dq-color-surface-raised);
}

:slotted(.app-nav-rail__link[aria-current='page']),
.app-nav-rail__link[aria-current='page'] {
  color: var(--dq-color-accent-soft);
  background: linear-gradient(100deg, var(--dq-color-surface-raised), var(--dq-color-surface-base));
  border-color: color-mix(in srgb, var(--dq-color-accent-strong) 50%, transparent);
}

.app-nav-rail__glyph {
  width: 20px;
  font-size: var(--dq-font-size-lg);
  line-height: var(--dq-font-leading-none);
  color: var(--dq-color-accent-strong);
  text-align: center;
}

.app-nav-rail--compact {
  align-items: center;
  padding-inline: var(--dq-space-2);
}

.app-nav-rail--compact .app-nav-rail__link {
  justify-content: center;
}
</style>
