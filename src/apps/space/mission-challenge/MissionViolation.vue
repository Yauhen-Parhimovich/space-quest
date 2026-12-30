<template>
  <div class="mission-violation">
    <app-status-badge class="mission-violation__badge" :tone="badgeTone">
      {{ labels.synthetic }}
    </app-status-badge>
    <ul
      class="mission-violation__lines"
      role="listbox"
      tabindex="0"
      aria-describedby="mission-violation-help"
      :aria-label="labels.lines"
      :aria-activedescendant="activeDescendant"
      @keydown="handleKeydown"
    >
      <li
        v-for="item in items"
        v-bind="item.attrs"
        :key="item.id"
        :class="item.classes"
        @click="handleLineClick(item.id)"
      >
        <span class="mission-violation__number">{{ item.number }}</span>
        <code class="mission-violation__code">{{ item.code }}</code>
      </li>
    </ul>
    <p id="mission-violation-help" class="mission-violation__help">{{ labels.help }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';

import { AppStatusBadge, Tone } from '@shared/ui';

import { useSpaceContext } from '../composables';
import type { ChallengeLine } from '../challenge';
import type { MissionViolationEmits, MissionViolationProps } from './MissionViolation.types.ts';

/**
 * Синтетический фрагмент кода, строки которого — варианты ответа (макет 10.D4). Это listbox: фокус
 * на самом списке, стрелки, Home и End ведут по непустым строкам, Enter или Пробел отвечает.
 */
const { lines, wrongIds } = defineProps<MissionViolationProps>();
const emit = defineEmits<MissionViolationEmits>();

const { texts } = useSpaceContext();

const badgeTone = Tone.ACCENT;

const choices = computed(() => lines.filter((line) => line.code !== ''));
const activeIndex = ref(0);

const labels = computed(() => texts.mission.challenge.violation);
const activeId = computed(() => choices.value[activeIndex.value]?.id ?? '');
const activeDescendant = computed(() => getOptionId(activeId.value));

const items = computed(() =>
  lines.map((line) => {
    const wrong = wrongIds.includes(line.id);
    return {
      id: line.id,
      code: line.code,
      number: wrong ? `✕ ${line.number}` : `${line.number}`,
      attrs: getLineAttrs(line),
      classes: {
        'mission-violation__line': true,
        'mission-violation__line--blank': line.code === '',
        'mission-violation__line--active': line.id === activeId.value,
        'mission-violation__line--wrong': wrong,
      },
    };
  }),
);

function getOptionId(id: string): string {
  return `mission-violation-line-${id}`;
}

/** Пустая строка — не вариант ответа, скринридер её пропускает. */
function getLineAttrs(line: ChallengeLine) {
  return line.code === ''
    ? { 'aria-hidden': true }
    : { id: getOptionId(line.id), role: 'option', 'aria-selected': line.id === wrongIds.at(-1) };
}

function chooseLine(line: ChallengeLine | undefined): void {
  if (line) {
    emit('choose', line);
  }
}

function handleLineClick(id: string): void {
  const index = choices.value.findIndex((line) => line.id === id);
  if (index !== -1) {
    activeIndex.value = index;
    chooseLine(choices.value[index]);
  }
}

async function moveTo(index: number): Promise<void> {
  activeIndex.value = Math.min(Math.max(index, 0), choices.value.length - 1);
  await nextTick();
  // Фокус остаётся на списке, поэтому панель сама за активной строкой не прокрутится.
  document.getElementById(activeDescendant.value)?.scrollIntoView({ block: 'nearest' });
}

async function handleKeydown(event: KeyboardEvent): Promise<void> {
  const targets = new Map([
    ['ArrowUp', activeIndex.value - 1],
    ['ArrowDown', activeIndex.value + 1],
    ['Home', 0],
    ['End', choices.value.length - 1],
  ]);
  const target = targets.get(event.key);
  if (target !== undefined) {
    event.preventDefault();
    await moveTo(target);
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    chooseLine(choices.value[activeIndex.value]);
  }
}
</script>

<style scoped src="./MissionViolation.css" />
