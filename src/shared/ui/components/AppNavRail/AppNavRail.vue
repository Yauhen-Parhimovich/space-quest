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

<style scoped src="./AppNavRail.css"></style>
