<template>
  <section class="mission-challenge" aria-live="off" aria-labelledby="mission-challenge-title">
    <h2
      id="mission-challenge-title"
      ref="heading"
      class="mission-challenge__title dq-heading-md"
      tabindex="-1"
    >
      {{ title }}
    </h2>
    <p class="dq-visually-hidden" role="status">{{ statusText }}</p>

    <mission-debrief v-if="isSolved" :debrief="challenge.debrief" :next-path="nextPath" />

    <template v-else>
      <template v-if="mistake">
        <div class="mission-challenge__block mission-challenge__block--wrong">
          <h3 class="mission-challenge__label">
            <span aria-hidden="true">✕</span> {{ mistake.source }}
          </h3>
          <p class="mission-challenge__text">{{ mistake.text }}</p>
        </div>
        <div class="mission-challenge__block">
          <h3 class="mission-challenge__label">{{ labels.hint }}</h3>
          <p class="mission-challenge__text">{{ hintText }}</p>
        </div>
        <h3 class="mission-challenge__label">{{ labels.rest }}</h3>
      </template>
      <p v-else class="dq-body">{{ labels.lead }}</p>
      <ul class="mission-challenge__options">
        <li v-for="option in restOptions" :key="option.id">
          <button class="mission-challenge__option" type="button" @click="handleChoose(option)">
            {{ option.text }}
          </button>
        </li>
      </ul>
      <p class="mission-challenge__note">{{ labels.note }}</p>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue';

import { useSpaceContext } from '../composables';
import MissionDebrief from './MissionDebrief.vue';
import type { ChallengeOption } from '../challenge';
import type { MissionChallengeEmits, MissionChallengeProps } from './MissionChallenge.types.ts';

/**
 * Необязательный челлендж миссии: выбрать компромисс этого кейса среди чужих (макет 10.D4).
 * Верный ответ сообщает родителю через `pass` и открывает разбор; неверный называет миссию, из
 * которой взят вариант, даёт подсказку и убирает вариант из списка — попытки не ограничены.
 * После ответа фокус на заголовке, итог объявляет `role="status"`; сама секция молчит
 * (`aria-live="off"`), иначе живая панель слоя зачитала бы весь разбор.
 */
const { challenge, passed, nextPath } = defineProps<MissionChallengeProps>();
const emit = defineEmits<MissionChallengeEmits>();

const { texts } = useSpaceContext();

const heading = useTemplateRef<HTMLElement>('heading');

/** Неверные ответы по порядку; разобран последний. */
const wrongOptions = ref<ChallengeOption[]>([]);
const solvedNow = ref(false);

const isSolved = computed(() => passed || solvedNow.value);

const labels = computed(() => texts.mission.challenge);

const restOptions = computed(() =>
  challenge.options.filter((option) => !wrongOptions.value.some((item) => item.id === option.id)),
);

const mistake = computed(() => {
  const option = wrongOptions.value.at(-1);
  const { before, open, close } = texts.mission.challenge.wrongSource;
  return (
    option && {
      text: option.text,
      source: `${before} ${option.source.id} ${open}${option.source.title}${close}`,
    }
  );
});

const hintText = computed(
  () => `${challenge.debrief.decision} ${texts.mission.challenge.hintQuestion}`,
);

const title = computed(() => {
  if (isSolved.value) {
    return texts.mission.challenge.passed;
  }
  return mistake.value ? texts.mission.challenge.wrong : texts.mission.challenge.title;
});

/** Объявляется только ответ этого визита: разбор пройденного раньше открывается молча. */
const statusText = computed(() => {
  if (solvedNow.value) {
    return texts.mission.challenge.passed;
  }
  return mistake.value ? `${texts.mission.challenge.wrong}. ${mistake.value.source}` : '';
});

async function handleChoose(option: ChallengeOption): Promise<void> {
  if (option.correct) {
    solvedNow.value = true;
    emit('pass');
  } else {
    wrongOptions.value = [...wrongOptions.value, option];
  }
  // Нажатая кнопка исчезает из списка: без переноса фокус ушёл бы на страницу.
  await nextTick();
  heading.value?.focus();
}
</script>

<style scoped src="./MissionChallenge.css" />
