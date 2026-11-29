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
import { useLabLabels, useRouteHashModel } from '~/composables';
import { LAB_WORKSPACE_TABS } from '~/model';
import { computed } from 'vue';

import { createPlanFormExperiment, PlanFormPreview } from '@modules/dynamic-form';
import { LabWorkspace, useExperiment, WorkspaceTab } from '@modules/lab';

import {
  PLAN_FORM_PRESENTATION,
  PLAN_FORM_PREVIEW_LABELS,
  PLAN_FORM_TEXTS,
} from './LabPlanFormDemo.constants.ts';

/**
 * Песочница Dynamic Form Engine. Тексты фиксируются при создании сессии, поэтому страница
 * пересоздаёт компонент при смене локали.
 */
const { locale } = useI18n();
const labels = useLabLabels();
const tab = useRouteHashModel(LAB_WORKSPACE_TABS, WorkspaceTab.DEMO);

const texts = PLAN_FORM_TEXTS[locale.value];
const experiment = useExperiment(createPlanFormExperiment(texts));
const { snapshot } = experiment;

const presentation = computed(() => PLAN_FORM_PRESENTATION[locale.value]);
const previewLabels = computed(() => PLAN_FORM_PREVIEW_LABELS[locale.value]);
</script>
