<template>
  <lab-split-workspace
    v-if="isSplit"
    v-model:tab="tab"
    :definition="definition"
    :snapshot="snapshot"
    :presentation="presentation"
    :labels="labels"
    @control-change="handleControlChange"
    @fixture-select="handleFixtureSelect"
    @reset="handleReset"
  >
    <template v-if="hasVisual" #visual="{ snapshot: state }">
      <slot name="visual" :snapshot="state" />
    </template>
  </lab-split-workspace>
  <div v-else class="lab-workspace">
    <section class="lab-workspace__task" :aria-labelledby="taskId">
      <div class="lab-workspace__task-head">
        <h2 :id="taskId" class="dq-eyebrow">{{ labels.task }}</h2>
        <app-status-badge :tone="badgeTone">{{ labels.synthetic }}</app-status-badge>
      </div>
      <p class="lab-workspace__task-text dq-body">{{ presentation.task }}</p>
    </section>

    <app-tabs v-model="activeTab" :tabs="tabs" :label="labels.tabList">
      <div v-if="isDemo" class="lab-workspace__demo">
        <div class="lab-workspace__toolbar">
          <div class="lab-workspace__fixture">
            <label class="lab-workspace__fixture-label dq-caption" :for="fixtureId">
              {{ labels.fixture }}
            </label>
            <select
              :id="fixtureId"
              class="lab-workspace__select"
              :value="snapshot.fixtureId"
              :aria-describedby="fixtureHintRef"
              @change="handleFixtureChange"
            >
              <option v-for="fixture in definition.fixtures" :key="fixture.id" :value="fixture.id">
                {{ fixture.label }}
              </option>
            </select>
          </div>
          <app-button :variant="resetVariant" :size="resetSize" @click="handleReset">
            {{ labels.reset }}
          </app-button>
        </div>
        <p v-if="fixtureDescription" :id="fixtureHintId" class="lab-workspace__hint dq-caption">
          {{ fixtureDescription }}
        </p>

        <div :class="gridClasses">
          <div class="lab-workspace__panel">
            <lab-controls
              :controls="visibleControls"
              :input="snapshot.input"
              :legend="labels.controls"
              :invalid-ids="invalidIds"
              @change="handleControlChange"
            />
          </div>
          <section v-if="hasVisual" class="lab-workspace__panel" :aria-labelledby="visualId">
            <h3 :id="visualId" class="lab-workspace__panel-title dq-eyebrow">
              {{ labels.visual }}
            </h3>
            <slot name="visual" :snapshot="snapshot" />
          </section>
        </div>

        <lab-state-inspector :snapshot="snapshot" :labels="labels" />
      </div>

      <div v-else-if="isCode" class="lab-workspace__sources">
        <figure
          v-for="source in presentation.sources"
          :key="source.id"
          class="lab-workspace__source"
        >
          <figcaption class="dq-caption dq-mono">{{ source.label }}</figcaption>
          <pre
            class="lab-workspace__code"
            tabindex="0"
            :aria-label="source.label"
          ><code>{{ source.code }}</code></pre>
        </figure>
      </div>

      <div v-else class="lab-workspace__story">
        <p v-for="paragraph in presentation.story" :key="paragraph" class="dq-body">
          {{ paragraph }}
        </p>
      </div>
    </app-tabs>
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, useId } from 'vue';

import { AppButton, AppStatusBadge, AppTabs, ButtonSize, ButtonVariant, Tone } from '@shared/ui';
import type { TabItem } from '@shared/ui';

import { useLabLayout } from '../composables';
import { IssueSeverity, LabLayout, WorkspaceTab } from '../model';
import LabControls from './LabControls.vue';
import LabStateInspector from './LabStateInspector.vue';
import type {
  LabWorkspaceEmits,
  LabWorkspaceProps,
  LabWorkspaceSlots,
} from './LabWorkspace.types.ts';

/**
 * Рабочее пространство эксперимента: задача, выбор fixture и сброс, контролы, визуализация
 * (слот `visual`), инспектор состояния и вкладки «код» / «история». Состояние не хранит —
 * получает снимок из `useExperiment` и отдаёт действия событиями. Активная вкладка —
 * `v-model:tab`; для deep-link приложение связывает её с hash. Раскладку задаёт экран
 * (`provideLabLayout`): в `split` всё отдаётся двухколоночному `LabSplitWorkspace`.
 */
const { definition, snapshot, presentation, labels } = defineProps<LabWorkspaceProps>();

const emit = defineEmits<LabWorkspaceEmits>();

const slots = defineSlots<LabWorkspaceSlots>();

const tab = defineModel<WorkspaceTab>('tab', { default: WorkspaceTab.DEMO });

const layout = useLabLayout();

// Раскладка `split` нужна только HUD Space: грузится лениво, в Professional её код не попадает.
const LabSplitWorkspace = defineAsyncComponent(async () => import('./LabSplitWorkspace.vue'));

const taskId = useId();
const fixtureId = useId();
const fixtureHintId = useId();
const visualId = useId();
const badgeTone = Tone.PLANNED;
const resetVariant = ButtonVariant.SECONDARY;
const resetSize = ButtonSize.SM;
const workspaceTabs: readonly WorkspaceTab[] = Object.values(WorkspaceTab);

const activeTab = computed({
  get: () => tab.value,
  set: (id: string) => {
    tab.value = workspaceTabs.find((item) => item === id) ?? WorkspaceTab.DEMO;
  },
});

const tabs = computed<TabItem[]>(() => workspaceTabs.map((id) => ({ id, label: labels.tabs[id] })));

const isSplit = layout === LabLayout.SPLIT;

const isDemo = computed(() => tab.value === WorkspaceTab.DEMO);

const isCode = computed(() => tab.value === WorkspaceTab.CODE);

const hasVisual = computed(() => slots.visual !== undefined);

const visibleControls = computed(() => definition.controls.filter(({ hidden }) => hidden !== true));

const gridClasses = computed(() => [
  'lab-workspace__grid',
  { 'lab-workspace__grid--single': !hasVisual.value },
]);

const fixtureDescription = computed(
  () => definition.fixtures.find((fixture) => fixture.id === snapshot.fixtureId)?.description,
);

const fixtureHintRef = computed(() =>
  fixtureDescription.value === undefined ? undefined : fixtureHintId,
);

const invalidIds = computed(() =>
  snapshot.issues
    .filter((issue) => issue.severity === IssueSeverity.ERROR)
    .flatMap((issue) => (issue.controlId === undefined ? [] : [issue.controlId])),
);

function handleFixtureChange(event: Event): void {
  if (event.target instanceof HTMLSelectElement) {
    emit('fixture-select', event.target.value);
  }
}

function handleFixtureSelect(id: string): void {
  emit('fixture-select', id);
}

function handleReset(): void {
  emit('reset');
}

function handleControlChange(id: string, value: unknown): void {
  emit('control-change', id, value);
}
</script>

<style scoped src="./LabWorkspace.css" />
