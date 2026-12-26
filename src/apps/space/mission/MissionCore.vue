<template>
  <div v-if="build" class="mission-core" aria-hidden="true">
    <span v-if="room.glass" class="mission-core__glass" :style="glassStyle" />
    <span v-if="room.veil" class="mission-core__veil" :style="fieldStyle" />
    <svg class="mission-core__field" :style="fieldStyle" viewBox="0 0 300 400">
      <ellipse class="mission-core__base" cx="150" cy="392" rx="140" ry="16" />
      <component
        :is="shape.tag"
        v-for="shape in shapes"
        :key="shape.id"
        :class="getShapeClass(shape)"
        v-bind="shape.attrs"
      />
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { MISSION_CORES } from './mission.constants.ts';
import { useCoreClock } from './useCoreClock.ts';
import type { CoreFrame, CoreShape } from './mission.types.ts';
import type { MissionCoreProps } from './MissionCore.types.ts';

/**
 * Каркас голо-ядра миссии (гибрид 9.D2.3): поверх комнаты кейса — поле SVG 300×400 на месте,
 * которое задаёт комната (у общей лаборатории ещё затемнение «пустого цилиндра», у светлых
 * комнат — тень за ядром); в поле построитель кадра кейса из реестра рисует свою
 * метафору фигурами: тон и оформление — классы, слой миссии подсвечивает свои фигуры. Ядро —
 * украшение: скринридеры его не видят, смысл миссии — в панели слоя. У кейса без ядра каркас
 * не рисуется, и в цилиндре остаётся нарисованное ядро фона.
 */
const props = defineProps<MissionCoreProps>();

const time = useCoreClock(props.animated);

const build = computed(() => MISSION_CORES[props.caseId]);
const shapes = computed(() => build.value?.(time.value) ?? []);

const glassStyle = computed(() => (props.room.glass ? getFrameStyle(props.room.glass) : {}));
const fieldStyle = computed(() => getFrameStyle(props.room.core));

function getShapeClass(shape: CoreShape): string[] {
  const classes = ['mission-core__shape', `mission-core__shape--${shape.tone}`];
  for (const style of shape.styles) {
    classes.push(`mission-core__shape--${style}`);
  }
  if (shape.lit === props.layer) {
    classes.push('mission-core__shape--lit');
  }
  return classes;
}

/** Прямоугольник кадра в пикселях области; пока кадр не размечен — скрыт. */
function getFrameStyle(frame: CoreFrame): Record<string, string> {
  const from = props.project(frame.from);
  const to = props.project(frame.to);
  if (!from || !to) {
    return { display: 'none' };
  }
  return {
    left: `${from.x}px`,
    top: `${from.y}px`,
    width: `${to.x - from.x}px`,
    height: `${to.y - from.y}px`,
  };
}
</script>

<style scoped src="./MissionCore.css" />
