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
            <app-icon v-if="item.icon" :name="item.icon" :size="22" />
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

import { AppIcon } from '../AppIcon';
import type { AppNavRailProps, AppNavRailSlots } from './AppNavRail.types.ts';

/**
 * Вертикальная основная навигация. `compact` оставляет только иконки. Приложения
 * рендерят router-ссылки через слот `link`, сами применяя `linkClass` и `aria-current`.
 */
const {
  items,
  currentId,
  label = 'Основная навигация',
  compact = false,
} = defineProps<AppNavRailProps>();

const slots = defineSlots<AppNavRailSlots>();

const classes = computed(() => ['app-nav-rail', { 'app-nav-rail--compact': compact }]);
const labelClasses = computed(() => ({ 'dq-visually-hidden': compact }));

function checkCurrent(item: NavItem): boolean {
  return item.id === currentId;
}

function getAriaCurrent(item: NavItem): 'page' | undefined {
  return checkCurrent(item) ? 'page' : undefined;
}

/** Компактная панель скрывает подписи, поэтому нативный tooltip называет иконку. */
function getTitle(item: NavItem): string | undefined {
  return compact ? item.label : undefined;
}
</script>

<style scoped src="./AppNavRail.css" />
