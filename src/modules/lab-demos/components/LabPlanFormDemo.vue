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
      <plan-form-preview :output="snapshot.output" :texts="texts" :labels="previewLabels" />
    </template>
  </lab-workspace>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { createPlanFormExperiment, PlanFormPreview } from '@modules/dynamic-form';
import { LabWorkspace, useExperiment } from '@modules/lab';
import type { WorkspaceTab } from '@modules/lab';

import {
  PLAN_FORM_PRESENTATION,
  PLAN_FORM_PREVIEW_LABELS,
  PLAN_FORM_TEXTS,
} from './LabPlanFormDemo.constants.ts';
import type { LabPlanFormDemoProps } from './LabPlanFormDemo.types.ts';

/**
 * Песочница Dynamic Form Engine. Тексты фиксируются при создании сессии, поэтому хост
 * пересоздаёт компонент при смене локали.
 */
const props = defineProps<LabPlanFormDemoProps>();
const tab = defineModel<WorkspaceTab>('tab', { required: true });

const texts = PLAN_FORM_TEXTS[props.locale];
const experiment = useExperiment(createPlanFormExperiment(texts));
const { snapshot } = experiment;

const presentation = computed(() => PLAN_FORM_PRESENTATION[props.locale]);
const previewLabels = computed(() => PLAN_FORM_PREVIEW_LABELS[props.locale]);
</script>
