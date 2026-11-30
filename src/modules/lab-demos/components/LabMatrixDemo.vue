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
import { computed } from 'vue';

import { LabWorkspace, useExperiment } from '@modules/lab';
import { createMatrixExperiment, MatrixEditor } from '@modules/matrix-invariants';
import type { WorkspaceTab } from '@modules/lab';

import {
  MATRIX_EDITOR_LABELS,
  MATRIX_PRESENTATION,
  MATRIX_TEXTS,
} from './LabMatrixDemo.constants.ts';
import type { LabMatrixDemoProps } from './LabMatrixDemo.types.ts';

/**
 * Песочница Matrix Invariant Editor (KB L09). Тексты фиксируются при создании сессии, поэтому хост
 * пересоздаёт компонент при смене локали.
 */
const props = defineProps<LabMatrixDemoProps>();
const tab = defineModel<WorkspaceTab>('tab', { required: true });

const experiment = useExperiment(createMatrixExperiment(MATRIX_TEXTS[props.locale]));
const { snapshot } = experiment;

const presentation = computed(() => MATRIX_PRESENTATION[props.locale]);
const previewLabels = computed(() => MATRIX_EDITOR_LABELS[props.locale]);
</script>
