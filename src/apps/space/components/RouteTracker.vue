<template>
  <section
    ref="root"
    class="route-tracker"
    data-scene-hud
    aria-labelledby="route-tracker-title"
    tabindex="-1"
  >
    <div class="route-tracker__head">
      <h2 id="route-tracker-title" class="route-tracker__title">{{ labels.routeTitle }}</h2>
      <span class="route-tracker__count">{{ tracker.count }}</span>
    </div>
    <span class="route-tracker__bar" aria-hidden="true">
      <span class="route-tracker__bar-fill" :style="fillStyle" />
    </span>
    <ol class="route-tracker__steps">
      <li v-for="step in tracker.steps" :key="step.id" :class="getStepClasses(step)">
        <span class="route-tracker__mark" aria-hidden="true">{{ getStepMark(step) }}</span>
        <router-link v-if="step.current" class="route-tracker__link" :to="step.path">
          {{ step.title }}
        </router-link>
        <span v-else class="route-tracker__name">
          {{ step.title }}
          <span v-if="step.done" class="dq-visually-hidden">{{ labels.stepDone }}</span>
        </span>
        <span class="route-tracker__code">{{ step.code }}</span>
      </li>
    </ol>
    <p v-if="tracker.current" class="route-tracker__compact">
      {{ compactLabel }}
      <router-link class="route-tracker__link" :to="tracker.current.path">
        {{ tracker.current.title }}
      </router-link>
    </p>
    <p v-else class="route-tracker__completed">{{ labels.completed }}</p>
    <button class="route-tracker__finish" type="button" @click="handleFinish">
      {{ finishLabel }}
    </button>
  </section>
</template>

<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';

import { useSpaceContext } from '../composables';
import type { RouteStepView } from '../onboarding';
import type { RouteTrackerEmits, RouteTrackerProps } from './RouteTracker.types.ts';

/**
 * Трекер быстрого маршрута на карте (макет 10.D3): какая точка следующая и сколько осталось.
 * Название следующей точки — ссылка сразу на её экран, для тех, кто не хочет лететь. На телефоне
 * вместо списка — одна строка «Дальше: …».
 */
const props = defineProps<RouteTrackerProps>();
const emit = defineEmits<RouteTrackerEmits>();

const { texts } = useSpaceContext();

const root = useTemplateRef<HTMLElement>('root');

const labels = computed(() => texts.onboarding);

const fillStyle = computed(() => ({ width: `${props.tracker.fill * 100}%` }));

const compactLabel = computed(
  () => `${texts.onboarding.next}: ${props.tracker.current?.sectorName ?? ''} →`,
);

const finishLabel = computed(() =>
  props.tracker.current ? texts.onboarding.finish : texts.onboarding.completedClose,
);

function getStepClasses(step: RouteStepView): Record<string, boolean> {
  return {
    'route-tracker__step': true,
    'route-tracker__step--current': step.current,
    'route-tracker__step--done': step.done,
  };
}

function getStepMark(step: RouteStepView): string {
  return step.done ? '✓' : String(step.number);
}

function handleFinish(): void {
  emit('finish');
}

function focus(): void {
  root.value?.focus();
}

defineExpose({ focus });
</script>

<style scoped src="./RouteTracker.css" />
