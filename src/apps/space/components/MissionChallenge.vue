<template>
  <section class="mission-challenge" aria-labelledby="mission-challenge-title">
    <h2 id="mission-challenge-title" class="dq-heading-md">{{ labels.title }}</h2>
    <p class="dq-body">{{ labels.lead }}</p>
    <ul class="mission-challenge__options">
      <li v-for="option in challenge.options" :key="option.id">
        <app-button
          :variant="getVariant(option.id)"
          :disabled="isSolved"
          @click="handleChoose(option)"
        >
          {{ option.text }}
        </app-button>
        <span v-if="checkWrong(option.id)" class="mission-challenge__mark dq-body-sm">
          {{ labels.wrongMark }}
        </span>
      </li>
    </ul>
    <p class="mission-challenge__result dq-body" role="status">{{ resultText }}</p>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import { AppButton, ButtonVariant } from '@shared/ui';

import { useSpaceContext } from '../composables';
import type { ChallengeOption } from '../challenge';
import type { MissionChallengeEmits, MissionChallengeProps } from './MissionChallenge.types.ts';

/**
 * Необязательный челлендж миссии: выбрать компромисс этого кейса среди чужих. Ошибка не
 * блокирует — можно пробовать снова; верный ответ сообщает родителю через `pass`.
 */
const { challenge, passed } = defineProps<MissionChallengeProps>();
const emit = defineEmits<MissionChallengeEmits>();

const { texts } = useSpaceContext();

const wrongIds = ref<string[]>([]);
const solvedNow = ref(false);

const isSolved = computed(() => passed || solvedNow.value);

const labels = computed(() => ({
  title: texts.mission.challenge.title,
  lead: texts.mission.challenge.lead,
  wrongMark: texts.mission.challenge.wrongMark,
}));

const resultText = computed(() => {
  if (isSolved.value) {
    return texts.mission.challenge.passed;
  }
  return wrongIds.value.length > 0 ? texts.mission.challenge.retry : '';
});

function checkWrong(optionId: string): boolean {
  return wrongIds.value.includes(optionId);
}

function getVariant(optionId: string): ButtonVariant {
  return checkWrong(optionId) ? ButtonVariant.QUIET : ButtonVariant.SECONDARY;
}

function handleChoose(option: ChallengeOption): void {
  if (option.correct) {
    solvedNow.value = true;
    emit('pass');
  } else if (!checkWrong(option.id)) {
    wrongIds.value = [...wrongIds.value, option.id];
  }
}
</script>

<style scoped src="./MissionChallenge.css" />
