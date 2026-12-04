<template>
  <div class="terminal-screen">
    <screen-header v-bind="header" />
    <section class="terminal-screen__console" aria-labelledby="terminal-log-title">
      <h2 id="terminal-log-title" class="terminal-screen__log-title dq-eyebrow">
        {{ labels.logLabel }}
      </h2>
      <div ref="logElement" class="terminal-screen__log dq-mono" role="log" tabindex="0">
        <p
          v-for="entry in entries"
          :key="entry.id"
          class="terminal-screen__line"
          :class="entry.className"
        >
          {{ entry.text }}
        </p>
      </div>
      <form class="terminal-screen__form" @submit.prevent="handleSubmit">
        <label class="terminal-screen__prompt dq-mono" for="terminal-input">
          <span aria-hidden="true">&gt;</span>
          <span class="terminal-screen__sr">{{ labels.inputLabel }}</span>
        </label>
        <input
          id="terminal-input"
          ref="inputElement"
          v-model="draft"
          class="terminal-screen__input dq-mono"
          type="text"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          maxlength="100"
          @keydown="handleKeydown"
        />
        <app-button type="submit">{{ labels.submit }}</app-button>
      </form>
    </section>
    <section class="terminal-screen__buttons" aria-labelledby="terminal-buttons-title">
      <h2 id="terminal-buttons-title" class="dq-heading-md">{{ labels.buttonsTitle }}</h2>
      <ul class="terminal-screen__list">
        <li v-for="button in buttons" :key="button.command">
          <app-button :variant="ButtonVariant.QUIET" @click="handleButton(button.command)">
            {{ button.label }}
          </app-button>
        </li>
      </ul>
    </section>
    <screen-actions :professional-label="labels.professional" />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';

import { AppButton, ButtonVariant } from '@shared/ui';

import { ScreenActions, ScreenHeader } from '../components';
import { useSpaceContext } from '../composables';
import { ProgressEventType, useProgressStore } from '../progress';
import {
  buildReply,
  BUTTON_COMMANDS,
  completeInput,
  MAX_HISTORY,
  MAX_LOG_ENTRIES,
  parseCommand,
  TerminalCommandType,
} from '../terminal';
import type { TerminalEnv } from '../terminal';

/**
 * Терминал: альтернативная навигация командами из белого списка. Ввод разбирает `parseCommand`,
 * ответ строит `buildReply`; экран только выводит строки, ведёт историю в памяти и выполняет
 * переход. Историю и журнал вывода не сохраняем — они живут, пока открыт экран.
 */
const { content, texts } = useSpaceContext();
const router = useRouter();
const progress = useProgressStore();

type LogEntry = { id: number; text: string; isInput: boolean };

const draft = ref('');
const logElement = useTemplateRef<HTMLElement>('logElement');
const inputElement = useTemplateRef<HTMLInputElement>('inputElement');
const rawEntries = ref<LogEntry[]>([{ id: 0, text: texts.terminal.welcome, isInput: false }]);
/** История введённых команд, старые первыми; `cursor` — позиция при листании стрелками. */
const history = ref<string[]>([]);
const cursor = ref(0);
let nextId = 1;

const header = computed(() => texts.planned.terminal);

const labels = computed(() => ({
  logLabel: texts.terminal.logLabel,
  inputLabel: texts.terminal.inputLabel,
  submit: texts.terminal.submit,
  buttonsTitle: texts.terminal.buttonsTitle,
  professional: texts.professional,
}));

const entries = computed(() =>
  rawEntries.value.map((entry) => ({
    ...entry,
    className: entry.isInput ? 'terminal-screen__line--input' : '',
  })),
);

const buttons = computed(() => BUTTON_COMMANDS.map((command) => ({ command, label: command })));

const env = computed<TerminalEnv>(() => ({ texts: texts.terminal, content, progress }));

function appendEntry(text: string, isInput: boolean): void {
  rawEntries.value = [...rawEntries.value, { id: nextId, text, isInput }].slice(-MAX_LOG_ENTRIES);
  nextId += 1;
}

async function scrollLogToEnd(): Promise<void> {
  await nextTick();
  if (logElement.value) {
    logElement.value.scrollTop = logElement.value.scrollHeight;
  }
}

function pushHistory(raw: string): void {
  history.value = [...history.value, raw].slice(-MAX_HISTORY);
  cursor.value = history.value.length;
}

/** Выполняет строку: эхо в журнал, ответ, переход. Пустая строка не пишется никуда. */
function runCommand(raw: string): void {
  const command = parseCommand(raw);
  if (command.type === TerminalCommandType.EMPTY) {
    return;
  }
  pushHistory(raw);
  appendEntry(`> ${raw.trim()}`, true);
  const reply = buildReply(command, env.value);
  if (reply.secret !== undefined) {
    progress.recordEvent(ProgressEventType.SECRET_FOUND, reply.secret);
  }
  for (const line of reply.lines) {
    appendEntry(line, false);
  }
  void scrollLogToEnd();
  if (reply.path !== '') {
    void router.push(reply.path);
  }
}

function handleSubmit(): void {
  runCommand(draft.value);
  draft.value = '';
}

function handleButton(command: string): void {
  runCommand(command);
  inputElement.value?.focus();
}

function stepHistory(step: number): void {
  const next = Math.min(Math.max(cursor.value + step, 0), history.value.length);
  cursor.value = next;
  draft.value = history.value[next] ?? '';
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Tab' && draft.value.trim() !== '') {
    const completed = completeInput(draft.value);
    if (completed !== draft.value) {
      event.preventDefault();
      draft.value = completed;
    }
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    stepHistory(-1);
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    stepHistory(1);
  }
}
</script>

<style scoped src="./TerminalScreen.css" />
