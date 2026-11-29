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
      <matrix-editor
        :output="snapshot.output"
        :labels="previewLabels"
        @cell-change="experiment.setControl"
      />
    </template>
  </lab-workspace>
</template>

<script setup lang="ts">
import { useLabLabels, useRouteHashModel } from '~/composables';
import { LAB_WORKSPACE_TABS } from '~/model';
import { computed } from 'vue';

import { LabWorkspace, useExperiment, WorkspaceTab } from '@modules/lab';
import { createMatrixExperiment, MatrixEditor } from '@modules/matrix-invariants';

import {
  MATRIX_EDITOR_LABELS,
  MATRIX_PRESENTATION,
  MATRIX_TEXTS,
} from './LabMatrixDemo.constants.ts';

/**
 * Песочница Matrix Invariant Editor (KB L09). Тексты фиксируются при создании сессии, поэтому страница
 * пересоздаёт компонент при смене локали.
 */
const { locale } = useI18n();
const labels = useLabLabels();
const tab = useRouteHashModel(LAB_WORKSPACE_TABS, WorkspaceTab.DEMO);

const experiment = useExperiment(createMatrixExperiment(MATRIX_TEXTS[locale.value]));
const { snapshot } = experiment;

const presentation = computed(() => MATRIX_PRESENTATION[locale.value]);
const previewLabels = computed(() => MATRIX_EDITOR_LABELS[locale.value]);
</script>
