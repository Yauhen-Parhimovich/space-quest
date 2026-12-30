<template>
  <div class="mission-debrief">
    <div v-if="hasSteps" class="mission-debrief__block">
      <h3 class="mission-debrief__label">{{ labels.steps }}</h3>
      <ol class="mission-debrief__steps">
        <li v-for="step in debrief.steps" :key="step">{{ step }}</li>
      </ol>
    </div>
    <div v-if="violation" class="mission-debrief__block mission-debrief__block--violation">
      <h3 class="mission-debrief__label">{{ violation.label }}</h3>
      <code class="mission-debrief__code">{{ violation.code }}</code>
      <p class="mission-debrief__text">{{ violation.note }}</p>
    </div>
    <div v-for="block in blocks" :key="block.id" :class="getBlockClasses(block.id)">
      <h3 class="mission-debrief__label">{{ block.label }}</h3>
      <p class="mission-debrief__text">{{ block.text }}</p>
    </div>
    <div v-if="hasActions" class="mission-debrief__actions">
      <router-link v-if="labPath" v-slot="{ href, navigate }" custom :to="labPath">
        <app-button :href="href" @click="navigate">{{ labels.checkLab }}</app-button>
      </router-link>
      <router-link v-if="nextPath" v-slot="{ href, navigate }" custom :to="nextPath">
        <app-button :href="href" :variant="ButtonVariant.SECONDARY" @click="navigate">
          {{ labels.nextMission }}
        </app-button>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppButton, ButtonVariant } from '@shared/ui';

import { useSpaceContext } from '../composables';
import { getLabPath } from '../model';
import type { MissionDebriefProps } from './MissionDebrief.types.ts';

/**
 * Разбор верного ответа (макет 10.D4): верный порядок шагов или найденная строка, если спрашивали о
 * них, решение → чем заплатили → что выиграли → альтернативы, дальше — проверить самому в песочнице миссии или перейти к следующей миссии.
 */
const { debrief, nextPath } = defineProps<MissionDebriefProps>();

const { texts } = useSpaceContext();

const labels = computed(() => ({
  checkLab: `${texts.mission.challenge.checkLab} ${debrief.labId ?? ''}`,
  nextMission: texts.mission.challenge.nextMission,
  steps: texts.mission.challenge.order.steps,
}));

const hasSteps = computed(() => debrief.steps.length > 0);
const violation = computed(() => {
  const line = debrief.violation;
  return (
    line && {
      label: `${texts.mission.challenge.violation.found} ${line.number}`,
      code: line.code.trim(),
      note: line.note,
    }
  );
});
/** Ценой отвечали только в «выберите компромисс». */
const priceLabel = computed(() => {
  const { price, order } = texts.mission.challenge;
  return hasSteps.value || violation.value ? order.price : price;
});
const labPath = computed(() => (debrief.labId === undefined ? '' : getLabPath(debrief.labId)));
const hasActions = computed(() => labPath.value !== '' || nextPath !== '');

const blocks = computed(() => {
  const { gain, alternatives } = texts.mission.challenge;
  return [
    { id: 'decision', label: texts.mission.decision, text: debrief.decision },
    { id: 'price', label: priceLabel.value, text: debrief.price },
    { id: 'gain', label: gain, text: debrief.gain },
    { id: 'alternatives', label: alternatives, text: debrief.alternatives },
  ].filter((block) => block.text !== '');
});

function getBlockClasses(blockId: string): string[] {
  return ['mission-debrief__block', `mission-debrief__block--${blockId}`];
}
</script>

<style scoped src="./MissionDebrief.css" />
