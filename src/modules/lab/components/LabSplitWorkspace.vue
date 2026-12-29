<template>
  <div class="lab-split">
    <div class="lab-split__main">
      <app-status-badge class="lab-split__badge" :tone="badgeTone">
        {{ labels.synthetic }}
      </app-status-badge>
      <app-tabs v-model="activeTab" :tabs="tabs" :label="labels.tabList">
        <div class="lab-split__body">
          <section class="lab-split__task" :aria-labelledby="taskId">
            <h2 :id="taskId" class="lab-split__eyebrow">{{ labels.task }}</h2>
            <p class="lab-split__task-text">{{ presentation.task }}</p>
          </section>

          <template v-if="isDemo">
            <div class="lab-split__presets">
              <div class="lab-split__chips" role="group" :aria-labelledby="presetsId">
                <span :id="presetsId" class="lab-split__presets-label">{{ labels.fixture }}</span>
                <button
                  v-for="fixture in fixtures"
                  :key="fixture.id"
                  :class="getFixtureClass(fixture)"
                  type="button"
                  :aria-pressed="fixture.pressed"
                  @click="handleFixture(fixture.id)"
                >
                  {{ fixture.label }}
                </button>
              </div>
              <app-button :variant="resetVariant" :size="resetSize" @click="handleReset">
                <span aria-hidden="true">↺</span> {{ labels.reset }}
              </app-button>
            </div>
            <p v-if="fixtureDescription" class="lab-split__hint">{{ fixtureDescription }}</p>
            <section v-if="hasVisual" class="lab-split__visual" :aria-labelledby="visualId">
              <h3 :id="visualId" class="lab-split__eyebrow">{{ labels.visual }}</h3>
              <slot name="visual" :snapshot="snapshot" />
            </section>
          </template>

          <div v-else-if="isCode" class="lab-split__sources">
            <figure
              v-for="source in presentation.sources"
              :key="source.id"
              class="lab-split__source"
            >
              <figcaption class="lab-split__source-label">{{ source.label }}</figcaption>
              <pre
                class="lab-split__code"
                tabindex="0"
                :aria-label="source.label"
              ><code>{{ source.code }}</code></pre>
            </figure>
          </div>

          <div v-else class="lab-split__story">
            <p v-for="paragraph in presentation.story" :key="paragraph">{{ paragraph }}</p>
          </div>
        </div>
      </app-tabs>
    </div>

    <div class="lab-split__aside">
      <section class="lab-split__section">
        <button
          class="lab-split__toggle"
          type="button"
          :aria-expanded="isControlsOpen"
          :aria-controls="controlsBodyId"
          @click="handleControlsToggle"
        >
          <span class="lab-split__toggle-title">{{ labels.controls }}</span>
          <span class="lab-split__toggle-summary">{{ controlsSummary }}</span>
          <span class="lab-split__toggle-mark" aria-hidden="true">▾</span>
        </button>
        <div :id="controlsBodyId" :class="controlsBodyClass">
          <lab-controls
            :controls="visibleControls"
            :input="snapshot.input"
            :legend="labels.controls"
            :invalid-ids="invalidIds"
            @change="handleControlChange"
          />
        </div>
      </section>
      <section class="lab-split__section">
        <button
          class="lab-split__toggle"
          type="button"
          :aria-expanded="isInspectorOpen"
          :aria-controls="inspectorBodyId"
          @click="handleInspectorToggle"
        >
          <span class="lab-split__toggle-title">{{ labels.inspector }}</span>
          <app-status-badge :tone="statusTone">{{ statusLabel }}</app-status-badge>
          <span class="lab-split__toggle-mark" aria-hidden="true">▾</span>
        </button>
        <div :id="inspectorBodyId" :class="inspectorBodyClass">
          <lab-state-inspector :snapshot="snapshot" :labels="labels" />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, shallowRef, useId } from 'vue';

import { AppButton, AppStatusBadge, AppTabs, ButtonSize, ButtonVariant, Tone } from '@shared/ui';
import type { TabItem } from '@shared/ui';

import { ControlKind, IssueSeverity, WorkspaceTab } from '../model';
import LabControls from './LabControls.vue';
import LabStateInspector from './LabStateInspector.vue';
import type { ControlDefinition } from '../model';
import type {
  FixtureChip,
  LabSplitWorkspaceEmits,
  LabSplitWorkspaceProps,
  LabSplitWorkspaceSlots,
} from './LabSplitWorkspace.types.ts';

/**
 * Воркспейс в две стеклянные колонки HUD Space (макет 1:61): слева вкладки с бейджем, задача,
 * пресеты чипами со «Сбросить» и визуализация; справа параметры и инспектор состояния. На узком
 * экране (макет 1:63) — одна панель, параметры и инспектор свёрнуты в строки с кратким итогом.
 * Логика та же, что у стопки: снимок приходит готовым, действия уходят событиями.
 */
const { definition, snapshot, presentation, labels } = defineProps<LabSplitWorkspaceProps>();

const emit = defineEmits<LabSplitWorkspaceEmits>();

const slots = defineSlots<LabSplitWorkspaceSlots>();

const tab = defineModel<WorkspaceTab>('tab', { default: WorkspaceTab.DEMO });

const taskId = useId();
const presetsId = useId();
const visualId = useId();
const controlsBodyId = useId();
const inspectorBodyId = useId();
const badgeTone = Tone.PLANNED;
const resetVariant = ButtonVariant.SECONDARY;
const resetSize = ButtonSize.SM;
const workspaceTabs: readonly WorkspaceTab[] = Object.values(WorkspaceTab);

/** Свёрнутость важна только на узком экране; на широком обе колонки раскрыты всегда. */
const isControlsOpen = shallowRef(false);
const isInspectorOpen = shallowRef(false);

const activeTab = computed({
  get: () => tab.value,
  set: (id: string) => {
    tab.value = workspaceTabs.find((item) => item === id) ?? WorkspaceTab.DEMO;
  },
});

const tabs = computed<TabItem[]>(() => workspaceTabs.map((id) => ({ id, label: labels.tabs[id] })));

const isDemo = computed(() => tab.value === WorkspaceTab.DEMO);

const isCode = computed(() => tab.value === WorkspaceTab.CODE);

const hasVisual = computed(() => slots.visual !== undefined);

const visibleControls = computed(() => definition.controls.filter(({ hidden }) => hidden !== true));

const fixtures = computed<FixtureChip[]>(() =>
  definition.fixtures.map(({ id, label, description }) => ({
    id,
    label,
    description,
    pressed: id === snapshot.fixtureId,
  })),
);

const fixtureDescription = computed(
  () => fixtures.value.find((fixture) => fixture.pressed)?.description,
);

const invalidIds = computed(() =>
  snapshot.issues
    .filter((issue) => issue.severity === IssueSeverity.ERROR)
    .flatMap((issue) => (issue.controlId === undefined ? [] : [issue.controlId])),
);

const statusTone = computed(() => (snapshot.valid ? Tone.SUCCESS : Tone.DANGER));

const statusLabel = computed(() => (snapshot.valid ? labels.valid : labels.invalid));

/** Итог свёрнутых параметров: подписи выбранных вариантов, затем числа через «/». */
const controlsSummary = computed(() => {
  const choices = visibleControls.value.flatMap((control) => getChoiceLabel(control));
  const numbers = visibleControls.value
    .filter((control) => control.kind === ControlKind.NUMBER)
    .map((control) => String(snapshot.input[control.id] ?? ''));
  return [...choices, numbers.join(' / ')].filter((part) => part !== '').join(' · ');
});

const controlsBodyClass = computed(() => getBodyClass(isControlsOpen.value));

const inspectorBodyClass = computed(() => getBodyClass(isInspectorOpen.value));

function getChoiceLabel(control: ControlDefinition): string[] {
  if (control.kind !== ControlKind.SELECT) {
    return [];
  }
  const value = snapshot.input[control.id];
  const option = control.options.find((item) => item.value === value);
  return option === undefined ? [] : [option.label];
}

function getBodyClass(isOpen: boolean): Record<string, boolean> {
  return { 'lab-split__section-body': true, 'lab-split__section-body--collapsed': !isOpen };
}

function getFixtureClass(fixture: FixtureChip): Record<string, boolean> {
  return {
    'lab-split__chip': true,
    'dq-touch-target': true,
    'lab-split__chip--pressed': fixture.pressed,
  };
}

function handleFixture(id: string): void {
  emit('fixture-select', id);
}

function handleReset(): void {
  emit('reset');
}

function handleControlChange(id: string, value: unknown): void {
  emit('control-change', id, value);
}

function handleControlsToggle(): void {
  isControlsOpen.value = !isControlsOpen.value;
}

function handleInspectorToggle(): void {
  isInspectorOpen.value = !isInspectorOpen.value;
}
</script>

<style scoped src="./LabSplitWorkspace.css" />
