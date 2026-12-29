<template>
  <div class="mission-steps">
    <p id="mission-steps-help" class="mission-steps__help">{{ labels.help }}</p>
    <p class="dq-visually-hidden" role="status">{{ announcement }}</p>
    <ol
      ref="list"
      class="mission-steps__list"
      @keydown="handleKeydown"
      @pointerdown="handlePointerDown"
      @pointermove="handlePointerMove"
      @pointerup="handlePointerUp"
      @pointercancel="handlePointerCancel"
    >
      <li v-for="item in items" :key="item.id" :class="item.classes" :style="item.style">
        <span class="mission-steps__number" aria-hidden="true">{{ item.number }}</span>
        <span class="mission-steps__text">{{ item.text }}</span>
        <button
          class="mission-steps__handle"
          type="button"
          aria-describedby="mission-steps-help"
          :aria-label="item.handleLabel"
          :aria-pressed="item.active"
          :data-step-id="item.id"
          @click="handleHandleClick(item.id)"
        >
          <span class="mission-steps__grip" aria-hidden="true" />
        </button>
      </li>
    </ol>
    <app-button @click="handleCheck">{{ labels.check }}</app-button>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from 'vue';

import { AppButton } from '@shared/ui';

import { useSpaceContext } from '../composables';
import { useStepDrag } from './useStepDrag.ts';
import { useStepOrder } from './useStepOrder.ts';
import type { MissionStepsEmits, MissionStepsProps } from './MissionSteps.types.ts';

/**
 * Список шагов челленджа (макет 10.D4). Порядок меняют перетаскиванием за ручку, с клавиатуры
 * (Пробел, стрелки, Esc) или двумя нажатиями: взять шаг, затем нажать ручку нужного места —
 * перетаскивание не обязательно и на сенсорном экране (WCAG 2.5.7).
 */
const { steps } = defineProps<MissionStepsProps>();
const emit = defineEmits<MissionStepsEmits>();

const { texts } = useSpaceContext();

const list = useTemplateRef<HTMLElement>('list');

const { ordered, grabbedId, announcement, toggleStep, shiftStep, cancelStep, placeStep } =
  useStepOrder(steps);
const {
  preview,
  draggedId,
  checkDragged,
  handlePointerDown,
  handlePointerMove,
  handlePointerUp,
  handlePointerCancel,
} = useStepDrag(list, ordered, placeStep);

const labels = computed(() => texts.mission.challenge.order);

const items = computed(() =>
  ordered.value.map((step) => {
    const index = preview.value.indexOf(step);
    const active = step.id === grabbedId.value || step.id === draggedId.value;
    return {
      id: step.id,
      text: step.text,
      number: index + 1,
      active,
      handleLabel: `${labels.value.handle} ${index + 1}: ${step.text}`,
      classes: { 'mission-steps__item': true, 'mission-steps__item--active': active },
      // Во время перетаскивания DOM не меняется, место шага показывает `order`.
      style: { order: index },
    };
  }),
);

function getHandle(id: string): HTMLElement | null | undefined {
  return list.value?.querySelector<HTMLElement>(`[data-step-id="${id}"]`);
}

/** Перестановка узла в DOM снимает с ручки фокус — возвращаем. */
async function focusHandle(id: string): Promise<void> {
  await nextTick();
  getHandle(id)?.focus();
}

async function handleHandleClick(id: string): Promise<void> {
  // Браузер присылает `click` и после перетаскивания.
  if (checkDragged()) {
    return;
  }
  const target = grabbedId.value ?? id;
  toggleStep(id);
  await focusHandle(target);
}

async function handleKeydown(event: KeyboardEvent): Promise<void> {
  const id = grabbedId.value;
  if (id === undefined) {
    return;
  }
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
    shiftStep(event.key === 'ArrowUp' ? -1 : 1);
    await focusHandle(id);
  } else if (event.key === 'Escape') {
    // Иначе Esc увёл бы с экрана миссии (`useEscapeBack`).
    event.preventDefault();
    cancelStep();
    await focusHandle(id);
  }
}

function handleCheck(): void {
  emit('check', ordered.value);
}

/** Список бывает выше панели: она прокручивается за перетаскиваемым шагом. */
watch(preview, async () => {
  const id = draggedId.value;
  if (id !== undefined) {
    await nextTick();
    getHandle(id)?.scrollIntoView({ block: 'nearest' });
  }
});
</script>

<style scoped src="./MissionSteps.css" />
