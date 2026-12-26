<template>
  <figure class="hud-flight-radar">
    <figcaption class="hud-flight-radar__title">{{ title }}</figcaption>
    <svg class="hud-flight-radar__map" viewBox="0 0 100 100" role="img" :aria-label="summary">
      <path class="hud-flight-radar__grid" :d="gridPath" />
      <path class="hud-flight-radar__view" :d="viewPath" />
      <line v-if="courseLine" class="hud-flight-radar__course" v-bind="courseLine" />
      <circle class="hud-flight-radar__scan" v-bind="scanCircle" />
      <g v-for="dot in dots" :key="dot.id" :class="dot.classes">
        <circle :cx="dot.cx" :cy="dot.cy" r="1.6" />
        <text class="hud-flight-radar__name" :x="dot.textX" :y="dot.textY">{{ dot.name }}</text>
      </g>
      <path
        class="hud-flight-radar__ship"
        :transform="shipTransform"
        d="M 0 -3.4 L 2.3 2.6 L 0 1.4 L -2.3 2.6 Z"
      />
    </svg>
  </figure>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { HudFlightRadarProps } from './HudFlightRadar.types.ts';

/**
 * Радар / карта полёта (макеты 1:53, 1:55): сверху вниз вся карта — сетка, станции с позывными,
 * корабль-стрелка по курсу, сектор обзора камеры, круг скана и пунктир курса к цели. Станция в
 * радиусе скана — циановая. Картинку скринридер не читает: вместо неё — `summary`.
 */
const props = defineProps<HudFlightRadarProps>();

/** Поле радара — 100×100; сектор обзора камеры — ±1 рад от носа. */
const field = 100;
const viewAngle = 1;
const viewReach = 50;

const gridPath = buildGridPath();

const shipPoint = computed(() => toField(props.ship.position));

const viewPath = computed(() => {
  const { x, y } = shipPoint.value;
  const from = props.ship.heading - viewAngle;
  const to = props.ship.heading + viewAngle;
  const start = getPolar(from);
  const end = getPolar(to);
  return `M ${x} ${y} L ${x + start.x} ${y + start.y} A ${viewReach} ${viewReach} 0 0 1 ${x + end.x} ${y + end.y} Z`;
});

const courseLine = computed(() => {
  const target = props.systems.find((system) => system.id === props.courseId);
  const to = target === undefined ? undefined : toField(target.position);
  return to && { x1: shipPoint.value.x, y1: shipPoint.value.y, x2: to.x, y2: to.y };
});

const scanCircle = computed(() => ({
  cx: shipPoint.value.x,
  cy: shipPoint.value.y,
  r: props.scanRadius * field,
}));

const dots = computed(() =>
  props.systems.map((system) => {
    const point = toField(system.position);
    const distance = Math.hypot(
      system.position.x - props.ship.position.x,
      system.position.y - props.ship.position.y,
    );
    // Подпись — справа сверху от точки; у правого края — слева.
    const isRight = point.x > field * 0.78;
    return {
      id: system.id,
      name: system.name,
      cx: point.x,
      cy: point.y,
      textX: isRight ? point.x - 2.6 : point.x + 2.6,
      textY: Math.max(point.y - 2.4, 4),
      classes: {
        'hud-flight-radar__system': true,
        'hud-flight-radar__system--near': distance <= props.scanRadius,
        'hud-flight-radar__system--course': system.id === props.courseId,
        'hud-flight-radar__system--end': isRight,
      },
    };
  }),
);

const shipTransform = computed(() => {
  const { x, y } = shipPoint.value;
  return `translate(${x} ${y}) rotate(${(props.ship.heading * 180) / Math.PI})`;
});

/** Сетка 6×6 поверх карты. */
function buildGridPath(): string {
  const steps = [1, 2, 3, 4, 5].map((step) => (step * field) / 6);
  return steps.map((at) => `M ${at} 0 V ${field} M 0 ${at} H ${field}`).join(' ');
}

function toField(point: { x: number; y: number }): { x: number; y: number } {
  return { x: point.x * field, y: point.y * field };
}

/** Вектор длины `viewReach` по курсу `angle` (0 — вверх, по часовой). */
function getPolar(angle: number): { x: number; y: number } {
  return { x: Math.sin(angle) * viewReach, y: -Math.cos(angle) * viewReach };
}
</script>

<style scoped src="./HudFlightRadar.css" />
