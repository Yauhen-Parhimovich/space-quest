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
import { useLabLabels, useRouteHashModel } from '~/composables';
import { LAB_WORKSPACE_TABS } from '~/model';
import { computed } from 'vue';

import { ContractDriftPreview, createContractDriftExperiment } from '@modules/contract-drift';
import { LabWorkspace, useExperiment, WorkspaceTab } from '@modules/lab';

import {
  CONTRACT_DRIFT_PRESENTATION,
  CONTRACT_DRIFT_PREVIEW_LABELS,
  CONTRACT_DRIFT_TEXTS,
} from './LabContractDriftDemo.constants.ts';

/**
 * Песочница Contract Drift (KB L01). Тексты фиксируются при создании сессии, поэтому страница
 * пересоздаёт компонент при смене локали.
 */
const { locale } = useI18n();
const labels = useLabLabels();
const tab = useRouteHashModel(LAB_WORKSPACE_TABS, WorkspaceTab.DEMO);

const experiment = useExperiment(createContractDriftExperiment(CONTRACT_DRIFT_TEXTS[locale.value]));
const { snapshot } = experiment;

const presentation = computed(() => CONTRACT_DRIFT_PRESENTATION[locale.value]);
const previewLabels = computed(() => CONTRACT_DRIFT_PREVIEW_LABELS[locale.value]);
</script>
