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
      <api-adapter-preview :output="snapshot.output" :texts="texts" :labels="previewLabels" />
    </template>
  </lab-workspace>
</template>

<script setup lang="ts">
import { useLabLabels, useRouteHashModel } from '~/composables';
import { LAB_WORKSPACE_TABS } from '~/model';
import { computed } from 'vue';

import { ApiAdapterPreview, createApiAdapterExperiment } from '@modules/api-adapter';
import { LabWorkspace, useExperiment, WorkspaceTab } from '@modules/lab';

import {
  API_ADAPTER_PRESENTATION,
  API_ADAPTER_PREVIEW_LABELS,
  API_ADAPTER_TEXTS,
} from './LabApiAdapterDemo.constants.ts';

/**
 * Песочница API Adapter Studio. Тексты фиксируются при создании сессии, поэтому страница
 * пересоздаёт компонент при смене локали.
 */
const { locale } = useI18n();
const labels = useLabLabels();
const tab = useRouteHashModel(LAB_WORKSPACE_TABS, WorkspaceTab.DEMO);

const texts = API_ADAPTER_TEXTS[locale.value];
const experiment = useExperiment(createApiAdapterExperiment(texts));
const { snapshot } = experiment;

const presentation = computed(() => API_ADAPTER_PRESENTATION[locale.value]);
const previewLabels = computed(() => API_ADAPTER_PREVIEW_LABELS[locale.value]);
</script>
