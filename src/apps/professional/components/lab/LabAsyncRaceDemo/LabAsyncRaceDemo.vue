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
import { useLabLabels, useRouteHashModel } from '~/composables';
import { LAB_WORKSPACE_TABS } from '~/model';
import { computed } from 'vue';

import { AsyncRacePreview, createAsyncRaceExperiment } from '@modules/async-race';
import { LabWorkspace, useExperiment, WorkspaceTab } from '@modules/lab';

import {
  ASYNC_RACE_PRESENTATION,
  ASYNC_RACE_PREVIEW_LABELS,
  ASYNC_RACE_TEXTS,
} from './LabAsyncRaceDemo.constants.ts';

/**
 * Песочница Async Race (KB L02). Тексты фиксируются при создании сессии, поэтому страница
 * пересоздаёт компонент при смене локали.
 */
const { locale } = useI18n();
const labels = useLabLabels();
const tab = useRouteHashModel(LAB_WORKSPACE_TABS, WorkspaceTab.DEMO);

const experiment = useExperiment(createAsyncRaceExperiment(ASYNC_RACE_TEXTS[locale.value]));
const { snapshot } = experiment;

const presentation = computed(() => ASYNC_RACE_PRESENTATION[locale.value]);
const previewLabels = computed(() => ASYNC_RACE_PREVIEW_LABELS[locale.value]);
</script>
