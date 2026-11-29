<template>
  <lab-workspace
    v-model:tab="tab"
    :definition="experiment.definition"
    :snapshot="snapshot"
    :presentation="presentation"
    :labels="labels"
    @control-change="experiment.setControl"
    @fixture-select="experiment.loadFixture"
    @reset="experiment.reset"
  >
    <template #visual>
      <async-race-preview :output="snapshot.output" :labels="previewLabels" />
    </template>
  </lab-workspace>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AsyncRacePreview, createAsyncRaceExperiment } from '@modules/async-race';
import { LabWorkspace, useExperiment } from '@modules/lab';
import type { WorkspaceTab } from '@modules/lab';

import {
  ASYNC_RACE_PRESENTATION,
  ASYNC_RACE_PREVIEW_LABELS,
  ASYNC_RACE_TEXTS,
} from './LabAsyncRaceDemo.constants.ts';
import type { LabAsyncRaceDemoProps } from './LabAsyncRaceDemo.types.ts';

/**
 * Песочница Async Race (KB L02). Тексты фиксируются при создании сессии, поэтому хост
 * пересоздаёт компонент при смене локали.
 */
const props = defineProps<LabAsyncRaceDemoProps>();
const tab = defineModel<WorkspaceTab>('tab', { required: true });

const experiment = useExperiment(createAsyncRaceExperiment(ASYNC_RACE_TEXTS[props.locale]));
const { snapshot } = experiment;

const presentation = computed(() => ASYNC_RACE_PRESENTATION[props.locale]);
const previewLabels = computed(() => ASYNC_RACE_PREVIEW_LABELS[props.locale]);
</script>
