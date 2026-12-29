<template>
  <div class="expertise-map">
    <div
      ref="orbit"
      class="expertise-map__orbit"
      role="radiogroup"
      :aria-label="label"
      @keydown="handleKeydown"
    >
      <span
        v-for="(area, index) in areas"
        :key="area.id"
        :class="getWireClasses(area.id)"
        :style="getNodeStyle(index)"
        aria-hidden="true"
      ></span>
      <span class="expertise-map__core" aria-hidden="true">{{ center }}</span>
      <button
        v-for="(area, index) in areas"
        :key="area.id"
        :class="getNodeClasses(area.id)"
        :style="getNodeStyle(index)"
        type="button"
        role="radio"
        :aria-checked="checkActive(area.id)"
        :tabindex="getTabIndex(area.id)"
        @click="handleSelect(area.id)"
      >
        {{ area.label }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useTemplateRef } from 'vue';
import type { StyleValue } from 'vue';

import type { ExpertiseMapProps } from './ExpertiseMap.types.ts';

/**
 * Радиальная карта направлений компетенций — WAI-ARIA radio group: стрелки перемещают и выбирают,
 * Home/End переходят к краям, выбранный узел — единственная точка табуляции. Ниже 780px орбита
 * сворачивается в переносимый список тех же кнопок.
 */
const { areas, label, center } = defineProps<ExpertiseMapProps>();

const active = defineModel<string>({ required: true });

const orbit = useTemplateRef<HTMLElement>('orbit');

// Соседи чередуются между двумя кольцами, чтобы шестнадцать подписей не перекрывались.
const outerRadius = '43%';
const innerRadius = '27%';

function checkActive(id: string): boolean {
  return id === active.value;
}

function getNodeClasses(id: string): Array<string | Record<string, boolean>> {
  return [
    'expertise-map__node',
    'dq-touch-target',
    { 'expertise-map__node--active': checkActive(id) },
  ];
}

function getWireClasses(id: string): Array<string | Record<string, boolean>> {
  return ['expertise-map__wire', { 'expertise-map__wire--active': checkActive(id) }];
}

/** Полярная позиция для CSS (`--angle`, `--radius`). */
function getNodeStyle(index: number): StyleValue {
  const angle = -90 + (index * 360) / Math.max(areas.length, 1);
  return {
    '--angle': `${angle}deg`,
    '--radius': index % 2 === 0 ? outerRadius : innerRadius,
  };
}

function getTabIndex(id: string): number {
  return checkActive(id) ? 0 : -1;
}

function handleSelect(id: string): void {
  active.value = id;
}

function getTargetIndex(key: string, current: number): number | undefined {
  const last = areas.length - 1;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return current >= last ? 0 : current + 1;
    case 'ArrowLeft':
    case 'ArrowUp':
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
  const current = areas.findIndex(({ id }) => id === active.value);
  const target = getTargetIndex(event.key, current);
  const area = target === undefined ? undefined : areas[target];
  if (!area) {
    return;
  }
  event.preventDefault();
  active.value = area.id;
  orbit.value?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[target ?? 0]?.focus();
}
</script>

<style scoped src="./ExpertiseMap.css" />
