<template>
  <div v-if="core" class="mission-core" aria-hidden="true">
    <span class="mission-core__glass" :style="glassStyle" />
    <svg class="mission-core__field" :style="fieldStyle" viewBox="0 0 300 400">
      <ellipse class="mission-core__base" cx="150" cy="392" rx="140" ry="16" />
      <component :is="core" :time="time" :layer="layer" />
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { MISSION_CORE_FRAME, MISSION_CORES, MISSION_CYLINDER_FRAME } from './mission.constants.ts';
import { useCoreClock } from './useCoreClock.ts';
import type { CoreFrame } from './mission.types.ts';
import type { MissionCoreProps } from './MissionCore.types.ts';

/**
 * Каркас голо-ядра миссии (гибрид 9.D2.3): поверх цилиндра лаборатории — затемнение «пустого
 * цилиндра» и поле SVG 300×400, в котором ядро кейса из реестра рисует свою метафору. Ядро —
 * украшение: скринридеры его не видят, смысл миссии — в панели слоя. У кейса без ядра каркас
 * не рисуется, и в цилиндре остаётся нарисованное ядро фона.
 */
const props = defineProps<MissionCoreProps>();

const time = useCoreClock(props.animated);

const core = computed(() => MISSION_CORES[props.caseId]);

const glassStyle = computed(() => getFrameStyle(MISSION_CYLINDER_FRAME));
const fieldStyle = computed(() => getFrameStyle(MISSION_CORE_FRAME));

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
