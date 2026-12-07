<template>
  <g :class="rootClass">
    <line class="core-rule-tiers__axis" x1="150" y1="30" x2="150" y2="385" />
    <ellipse
      v-for="ring in frame.rings"
      :key="ring.id"
      :class="getRingClass(ring)"
      cx="150"
      :cy="ring.cy"
      rx="120"
      ry="24"
    />
    <g v-for="thread in frame.threads" :key="thread.id" :class="getThreadClass(thread)">
      <path class="core-rule-tiers__thread-line" :d="thread.path" />
      <path
        class="core-rule-tiers__pulse"
        :d="thread.path"
        pathLength="1"
        :stroke-dashoffset="getPulseOffset(thread)"
      />
    </g>
    <circle
      v-for="node in frame.nodes"
      :key="node.id"
      :class="getNodeClass(node)"
      :cx="node.x"
      :cy="node.y"
      :r="node.r"
    />
  </g>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { MissionLayer } from './mission.enums.ts';
import { buildRuleTiers } from './ruleTiers.utils.ts';
import type { CoreRuleTiersProps } from './CoreRuleTiers.types.ts';
import type { TierNode, TierRing, TierThread } from './mission.types.ts';

/**
 * Ядро G-02 «Ярусы правил» (доска 23:390): шаги формы — кольца, поля — узлы, доменные правила —
 * оранжевые нити между полями разных шагов. Текущий шаг ярче, условный — пунктир; кольца
 * вращаются в разные стороны, по нитям бегут импульсы. На слое 2 подсвечены нити в обход
 * условного шага.
 */
const props = defineProps<CoreRuleTiersProps>();

const frame = computed(() => buildRuleTiers(props.time));

const rootClass = computed(() => ({
  'core-rule-tiers': true,
  'core-rule-tiers--engineering': props.layer === MissionLayer.ENGINEERING,
}));

function getRingClass(ring: TierRing): Record<string, boolean> {
  return {
    'core-rule-tiers__ring': true,
    'core-rule-tiers__ring--current': ring.current,
    'core-rule-tiers__ring--conditional': ring.conditional,
  };
}

function getNodeClass(node: TierNode): Record<string, boolean> {
  return { 'core-rule-tiers__node': true, 'core-rule-tiers__node--back': !node.front };
}

function getThreadClass(thread: TierThread): Record<string, boolean> {
  return { 'core-rule-tiers__thread': true, 'core-rule-tiers__thread--bypass': thread.bypass };
}

/** Импульс — короткий штрих пунктира, бегущий по нити. */
function getPulseOffset(thread: TierThread): number {
  return -thread.pulse;
}
</script>

<style scoped src="./CoreRuleTiers.css" />
