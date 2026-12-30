<template>
  <section class="mission-challenge" aria-live="off" aria-labelledby="mission-challenge-title">
    <div class="mission-challenge__head">
      <h2
        id="mission-challenge-title"
        ref="heading"
        class="mission-challenge__title dq-heading-md"
        tabindex="-1"
      >
        {{ title }}
      </h2>
      <app-button v-if="canRetry" :variant="retryVariant" :size="retrySize" @click="handleRetry">
        {{ labels.retry }}
      </app-button>
    </div>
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
        <div v-if="hintText" class="mission-challenge__block">
          <h3 class="mission-challenge__label">{{ labels.hint }}</h3>
          <p class="mission-challenge__text">{{ hintText }}</p>
        </div>
        <h3
          ref="restHeading"
          class="mission-challenge__label mission-challenge__rest"
          tabindex="-1"
        >
          {{ labels.rest }}
        </h3>
      </template>
      <p v-else class="dq-body">{{ labels.lead }}</p>
      <mission-steps v-if="hasSteps" :steps="steps" @check="handleCheck" />
      <mission-violation
        v-else-if="hasLines"
        :lines="lines"
        :wrong-ids="wrongLineIds"
        @choose="handleChooseLine"
      />
      <ul v-else class="mission-challenge__options">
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

import { AppButton, ButtonSize, ButtonVariant } from '@shared/ui';

import { ChallengeKind, countPlacedSteps } from '../challenge';
import { useSpaceContext } from '../composables';
import MissionDebrief from './MissionDebrief.vue';
import MissionSteps from './MissionSteps.vue';
import MissionViolation from './MissionViolation.vue';
import type { ChallengeLine, ChallengeOption, ChallengeStep } from '../challenge';
import type { MissionChallengeEmits, MissionChallengeProps } from './MissionChallenge.types.ts';

/**
 * Необязательный челлендж миссии (макет 10.D4): выбрать компромисс этого кейса среди чужих,
 * расставить его шаги по порядку — тогда неверная проверка говорит, сколько шагов на месте, —
 * или найти строку с нарушением: неверная остаётся во фрагменте отмеченной, с пояснением.
 * Верный ответ сообщает родителю через `pass` и открывает разбор; неверный называет миссию, из
 * которой взят вариант, даёт подсказку и убирает вариант из списка — попытки не ограничены.
 * После ответа фокус на заголовке, итог объявляет `role="status"`; сама секция молчит
 * (`aria-live="off"`), иначе живая панель слоя зачитала бы весь разбор.
 * На низком экране разбор занимает всю видимую часть панели, поэтому рядом с заголовком ошибки
 * есть «Ответить ещё раз»: прокручивает к оставшимся вариантам и переносит туда фокус.
 */
const { challenge, passed, nextPath } = defineProps<MissionChallengeProps>();
const emit = defineEmits<MissionChallengeEmits>();

const { texts } = useSpaceContext();

const heading = useTemplateRef<HTMLElement>('heading');
const restHeading = useTemplateRef<HTMLElement>('restHeading');

const retryVariant = ButtonVariant.QUIET;
const retrySize = ButtonSize.SM;

/** Неверные ответы по порядку; разобран последний. */
const wrongOptions = ref<ChallengeOption[]>([]);
/** Сколько шагов стояло на местах при последней неверной проверке порядка. */
const placedCount = ref<number>();
/** Неверно выбранные строки фрагмента по порядку; разобрана последняя. */
const wrongLines = ref<ChallengeLine[]>([]);
const solvedNow = ref(false);

const isSolved = computed(() => passed || solvedNow.value);

const steps = computed(() => (challenge.kind === ChallengeKind.ORDER ? challenge.steps : []));
const hasSteps = computed(() => challenge.kind === ChallengeKind.ORDER);

const lines = computed(() => (challenge.kind === ChallengeKind.VIOLATION ? challenge.lines : []));
const hasLines = computed(() => challenge.kind === ChallengeKind.VIOLATION);
const wrongLineIds = computed(() => wrongLines.value.map((line) => line.id));

/** Тексты задания: у шагов и нарушения заголовки свои, подсказка и примечание общие. */
const labels = computed(() => {
  const { order, violation, ...common } = texts.mission.challenge;
  if (challenge.kind === ChallengeKind.VIOLATION) {
    const { question } = challenge;
    const { lead: violationLead, passed: found, wrong: missed } = violation;
    return {
      ...common,
      title: question,
      lead: violationLead,
      passed: found,
      wrong: missed,
      rest: question,
    };
  }
  const { title: orderTitle, lead, passed: orderPassed, wrong, rest } = order;
  return hasSteps.value
    ? { ...common, title: orderTitle, lead, passed: orderPassed, wrong, rest }
    : common;
});

const restOptions = computed(() => {
  const options = challenge.kind === ChallengeKind.TRADEOFF ? challenge.options : [];
  return options.filter((option) => !wrongOptions.value.some((item) => item.id === option.id));
});

const mistake = computed(() => {
  if (placedCount.value !== undefined) {
    const { order, of } = texts.mission.challenge;
    return {
      text: order.wrongText,
      source: `${order.placed} ${placedCount.value} ${of} ${steps.value.length}`,
    };
  }
  const line = wrongLines.value.at(-1);
  if (line) {
    const { wrongSource } = texts.mission.challenge.violation;
    return { text: line.note, source: `${wrongSource} ${line.number}` };
  }
  const option = wrongOptions.value.at(-1);
  const { before, open, close } = texts.mission.challenge.wrongSource;
  return (
    option && {
      text: option.text,
      source: `${before} ${option.source.id} ${open}${option.source.title}${close}`,
    }
  );
});

/** Неверной строке хватает её пояснения: подсказки у «найдите нарушение» нет. */
const hintText = computed(() => {
  if (hasLines.value) {
    return '';
  }
  const { decision } = challenge.debrief;
  return hasSteps.value ? decision : `${decision} ${labels.value.hintQuestion}`;
});

const canRetry = computed(() => !isSolved.value && mistake.value !== undefined);

const title = computed(() => {
  if (isSolved.value) {
    return labels.value.passed;
  }
  return mistake.value ? labels.value.wrong : labels.value.title;
});

/** Объявляется только ответ этого визита: разбор пройденного раньше открывается молча. */
const statusText = computed(() => {
  if (solvedNow.value) {
    return labels.value.passed;
  }
  return mistake.value ? `${labels.value.wrong}. ${mistake.value.source}` : '';
});

function solve(): void {
  solvedNow.value = true;
  emit('pass');
}

/** Нажатая кнопка может исчезнуть: без переноса фокус ушёл бы на страницу. */
async function focusHeading(): Promise<void> {
  await nextTick();
  heading.value?.focus();
}

/** Фокус без прокрутки браузера: начало блока ставит `scrollIntoView`, отступ задаёт CSS. */
function handleRetry(): void {
  restHeading.value?.focus({ preventScroll: true });
  restHeading.value?.scrollIntoView({ block: 'start' });
}

async function handleChoose(option: ChallengeOption): Promise<void> {
  if (option.correct) {
    solve();
  } else {
    wrongOptions.value = [...wrongOptions.value, option];
  }
  await focusHeading();
}

async function handleChooseLine(line: ChallengeLine): Promise<void> {
  if (line.violation) {
    solve();
  } else {
    wrongLines.value = [...wrongLines.value, line];
  }
  await focusHeading();
}

async function handleCheck(ordered: ChallengeStep[]): Promise<void> {
  const placed = countPlacedSteps(ordered);
  if (placed === ordered.length) {
    solve();
  } else {
    placedCount.value = placed;
  }
  await focusHeading();
}
</script>

<style scoped src="./MissionChallenge.css" />
