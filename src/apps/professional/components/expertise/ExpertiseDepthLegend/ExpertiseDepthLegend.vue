<template>
  <dl class="expertise-depth">
    <div v-for="depth in COMPETENCY_DEPTHS" :key="depth" class="expertise-depth__item">
      <dt>
        <app-tag :tone="getTone(depth)">{{ getLabel(depth) }}</app-tag>
      </dt>
      <dd class="dq-body-sm">{{ getDescription(depth) }}</dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
import { COMPETENCY_DEPTH_TONE, COMPETENCY_DEPTHS } from '~/model';

import { AppTag } from '@shared/ui';
import type { CompetencyDepth } from '@modules/content';
import type { Tone } from '@shared/ui';

/** The honest depth scale: what each level means, never as percentages. */
const { t } = useI18n();

function getTone(depth: CompetencyDepth): Tone {
  return COMPETENCY_DEPTH_TONE[depth];
}

function getLabel(depth: CompetencyDepth): string {
  return t(`expertise.depth.level.${depth}`);
}

function getDescription(depth: CompetencyDepth): string {
  return t(`expertise.depth.description.${depth}`);
}
</script>

<style scoped src="./ExpertiseDepthLegend.css" />
