<template>
  <div class="terminal-screen">
    <screen-header class="terminal-screen__heading" v-bind="header" />
    <section class="terminal-screen__console" aria-labelledby="terminal-log-title">
      <div class="terminal-screen__bar">
        <h2 id="terminal-log-title" class="terminal-screen__code dq-mono">
          <span aria-hidden="true">{{ labels.logCode }} /</span> {{ labels.logLabel }}
        </h2>
        <p class="terminal-screen__online dq-mono">
          <span class="terminal-screen__dot" aria-hidden="true" />{{ labels.online }}
        </p>
      </div>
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
        <div class="terminal-screen__field">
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
            aria-describedby="terminal-input-hint"
            @keydown="handleKeydown"
          />
          <span id="terminal-input-hint" class="terminal-screen__hint dq-mono">
            {{ labels.inputHint }}
          </span>
        </div>
        <app-button class="terminal-screen__submit" type="submit">
          {{ labels.submit }} <span aria-hidden="true">↵</span>
        </app-button>
      </form>
    </section>
    <section class="terminal-screen__commands" aria-labelledby="terminal-buttons-title">
      <h2 id="terminal-buttons-title" class="terminal-screen__code dq-mono">
        <span aria-hidden="true">{{ labels.commandsCode }} /</span> {{ labels.buttonsTitle }}
      </h2>
      <p class="terminal-screen__lead">{{ labels.buttonsLead }}</p>
      <ul class="terminal-screen__list">
        <li v-for="button in buttons" :key="button.command">
          <button class="terminal-screen__command" type="button" @click="handleButton(button)">
            <span class="terminal-screen__name dq-mono">{{ button.command }}</span>
            <span class="terminal-screen__label">{{ button.hint }}</span>
            <span class="terminal-screen__arrow" aria-hidden="true">→</span>
          </button>
        </li>
      </ul>
      <h3
        id="terminal-travel-title"
        class="terminal-screen__code terminal-screen__code--warm dq-mono"
      >
        <span aria-hidden="true">{{ labels.travelCode }} /</span> {{ labels.travelTitle }}
      </h3>
      <ul class="terminal-screen__chips" aria-labelledby="terminal-travel-title">
        <li v-for="chip in travelChips" :key="chip.command">
          <button class="terminal-screen__chip dq-mono" type="button" @click="handleButton(chip)">
            {{ chip.label }}
          </button>
        </li>
      </ul>
      <label class="terminal-screen__code dq-mono" for="terminal-inspect">
        <span aria-hidden="true">{{ labels.inspectCode }} /</span> {{ labels.inspectTitle }}
      </label>
      <select
        id="terminal-inspect"
        v-model="inspectTarget"
        class="terminal-screen__select dq-mono"
        @change="handleInspectChange"
      >
        <option value="" disabled>{{ labels.inspectPlaceholder }}</option>
        <option v-for="option in caseOptions" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
      <p class="terminal-screen__footnote">{{ labels.footnote }}</p>
    </section>
    <scene-backdrop class="terminal-screen__scene" :painted="painted" />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';

import { AppButton } from '@shared/ui';
import { RenderMode } from '@modules/renderer';
import { GalaxyBackdrop } from '@modules/renderer-three';

import { SceneBackdrop, ScreenHeader } from '../components';
import { useSpaceContext } from '../composables';
import { ProgressEventType, useProgressStore } from '../progress';
import { getRenderSettings, useRenderPreferenceStore } from '../scene';
import {
  buildReply,
  BUTTON_COMMANDS,
  completeInput,
  getReplyLineKind,
  MAX_HISTORY,
  MAX_LOG_ENTRIES,
  parseCommand,
  TerminalCommandType,
  TerminalLineKind,
  TRAVEL_SECTORS,
} from '../terminal';
import type { TerminalEnv } from '../terminal';

/**
 * Терминал (макеты 1:65–1:67): командный зал в расфокусе фоном, слева шапка и консоль на стекле
 * (журнал, ввод с подсказкой), справа панель команд кнопками: простые команды, чипы `travel`,
 * выбор кейса для `inspect`. Ввод разбирает `parseCommand`, ответ строит `buildReply`; экран
 * только выводит строки, ведёт историю в памяти и выполняет переход. Историю и журнал вывода
 * не сохраняем — они живут, пока открыт экран.
 */
const { content, texts } = useSpaceContext();
const router = useRouter();
const progress = useProgressStore();

type LogEntry = { id: number; text: string; kind: TerminalLineKind };
/** Кнопка панели: строка команды целиком (`travel forge`) и подписи. */
type CommandButton = { command: string; label: string; hint: string };

const settings = getRenderSettings(useRenderPreferenceStore().preference);
const isFlat = settings.mode === RenderMode.FLAT;

const draft = ref('');
const inspectTarget = ref('');
const logElement = useTemplateRef<HTMLElement>('logElement');
const inputElement = useTemplateRef<HTMLInputElement>('inputElement');
const rawEntries = ref<LogEntry[]>([
  { id: 0, text: texts.terminal.welcome, kind: TerminalLineKind.OUTPUT },
]);
/** История введённых команд, старые первыми; `cursor` — позиция при листании стрелками. */
const history = ref<string[]>([]);
const cursor = ref(0);
let nextId = 1;

const header = computed(() => texts.planned.terminal);

const painted = computed(() => ({
  backdrop: GalaxyBackdrop.HOLOTABLE,
  quality: settings.quality,
  blurred: true,
}));

const labels = computed(() => ({
  logLabel: texts.terminal.logLabel,
  logCode: texts.terminal.codes.log,
  online: texts.terminal.online,
  inputLabel: texts.terminal.inputLabel,
  inputHint: texts.terminal.inputHint,
  submit: texts.terminal.submit,
  commandsCode: texts.terminal.codes.commands,
  buttonsTitle: texts.terminal.buttonsTitle,
  buttonsLead: texts.terminal.buttonsLead,
  travelCode: texts.terminal.codes.travel,
  travelTitle: texts.terminal.travelTitle,
  inspectCode: texts.terminal.codes.inspect,
  inspectTitle: texts.terminal.inspectTitle,
  inspectPlaceholder: texts.terminal.inspectPlaceholder,
  footnote: isFlat ? texts.terminal.footnoteFlat : texts.terminal.footnote,
}));

const lineClasses: Record<TerminalLineKind, string> = {
  [TerminalLineKind.INPUT]: 'terminal-screen__line--input',
  [TerminalLineKind.OUTPUT]: '',
  [TerminalLineKind.ERROR]: 'terminal-screen__line--error',
};

const entries = computed(() =>
  rawEntries.value.map((entry) => ({ ...entry, className: lineClasses[entry.kind] })),
);

const buttons = computed<CommandButton[]>(() =>
  BUTTON_COMMANDS.map((command) => ({
    command,
    label: command,
    hint: texts.terminal.buttonHints[command],
  })),
);

const travelChips = computed<CommandButton[]>(() =>
  TRAVEL_SECTORS.map((sectorId) => ({
    command: `${TerminalCommandType.TRAVEL} ${sectorId}`,
    label: sectorId,
    hint: '',
  })),
);

const caseOptions = computed(() =>
  content.caseStudies.map((item) => ({
    value: item.id.toLowerCase(),
    label: `${item.id.toLowerCase()} · ${item.title}`,
  })),
);

const env = computed<TerminalEnv>(() => ({ texts: texts.terminal, content, progress }));

function appendEntry(text: string, kind: TerminalLineKind): void {
  rawEntries.value = [...rawEntries.value, { id: nextId, text, kind }].slice(-MAX_LOG_ENTRIES);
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
  appendEntry(`> ${raw.trim()}`, TerminalLineKind.INPUT);
  const reply = buildReply(command, env.value);
  if (reply.secret !== undefined) {
    progress.recordEvent(ProgressEventType.SECRET_FOUND, reply.secret);
  }
  const kind = getReplyLineKind(command, reply);
  for (const line of reply.lines) {
    appendEntry(line, kind);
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

function handleButton(button: CommandButton): void {
  runCommand(button.command);
  inputElement.value?.focus();
}

/**
 * Выбор кейса не уводит с экрана сам (WCAG 3.2.2): он только подставляет `inspect <кейс>`
 * в поле ввода, а запуск — «Выполнить» или Enter.
 */
function handleInspectChange(): void {
  if (inspectTarget.value !== '') {
    draft.value = `${TerminalCommandType.INSPECT} ${inspectTarget.value}`;
    inputElement.value?.focus();
  }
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
