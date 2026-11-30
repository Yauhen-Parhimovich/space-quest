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
      <contract-drift-preview :output="snapshot.output" :labels="previewLabels" />
    </template>
  </lab-workspace>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { ContractDriftPreview, createContractDriftExperiment } from '@modules/contract-drift';
import { LabWorkspace, useExperiment } from '@modules/lab';
import type { WorkspaceTab } from '@modules/lab';

import {
  CONTRACT_DRIFT_PRESENTATION,
  CONTRACT_DRIFT_PREVIEW_LABELS,
  CONTRACT_DRIFT_TEXTS,
} from './LabContractDriftDemo.constants.ts';
import type { LabContractDriftDemoProps } from './LabContractDriftDemo.types.ts';

/**
 * Песочница Contract Drift (KB L01). Тексты фиксируются при создании сессии, поэтому хост
 * пересоздаёт компонент при смене локали.
 */
const props = defineProps<LabContractDriftDemoProps>();
const tab = defineModel<WorkspaceTab>('tab', { required: true });

const experiment = useExperiment(createContractDriftExperiment(CONTRACT_DRIFT_TEXTS[props.locale]));
const { snapshot } = experiment;

const presentation = computed(() => CONTRACT_DRIFT_PRESENTATION[props.locale]);
const previewLabels = computed(() => CONTRACT_DRIFT_PREVIEW_LABELS[props.locale]);
</script>
