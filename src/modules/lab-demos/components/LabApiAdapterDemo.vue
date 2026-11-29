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
import { computed } from 'vue';

import { ApiAdapterPreview, createApiAdapterExperiment } from '@modules/api-adapter';
import { LabWorkspace, useExperiment } from '@modules/lab';
import type { WorkspaceTab } from '@modules/lab';

import {
  API_ADAPTER_PRESENTATION,
  API_ADAPTER_PREVIEW_LABELS,
  API_ADAPTER_TEXTS,
} from './LabApiAdapterDemo.constants.ts';
import type { LabApiAdapterDemoProps } from './LabApiAdapterDemo.types.ts';

/**
 * Песочница API Adapter Studio. Тексты фиксируются при создании сессии, поэтому хост
 * пересоздаёт компонент при смене локали.
 */
const props = defineProps<LabApiAdapterDemoProps>();
const tab = defineModel<WorkspaceTab>('tab', { required: true });

const texts = API_ADAPTER_TEXTS[props.locale];
const experiment = useExperiment(createApiAdapterExperiment(texts));
const { snapshot } = experiment;

const presentation = computed(() => API_ADAPTER_PRESENTATION[props.locale]);
const previewLabels = computed(() => API_ADAPTER_PREVIEW_LABELS[props.locale]);
</script>
