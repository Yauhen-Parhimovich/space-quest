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
      <widget-preview :output="snapshot.output" :labels="previewLabels" />
    </template>
  </lab-workspace>
</template>

<script setup lang="ts">
import { useLabLabels, useRouteHashModel } from '~/composables';
import { LAB_WORKSPACE_TABS } from '~/model';
import { computed } from 'vue';

import { createWidgetExperiment, WidgetPreview } from '@modules/framework-agnostic';
import { LabWorkspace, useExperiment, WorkspaceTab } from '@modules/lab';

import {
  WIDGET_PRESENTATION,
  WIDGET_PREVIEW_LABELS,
  WIDGET_TEXTS,
} from './LabWidgetDemo.constants.ts';

/**
 * Песочница Framework-agnostic UI (KB L06). Тексты фиксируются при создании сессии, поэтому страница
 * пересоздаёт компонент при смене локали.
 */
const { locale } = useI18n();
const labels = useLabLabels();
const tab = useRouteHashModel(LAB_WORKSPACE_TABS, WorkspaceTab.DEMO);

const experiment = useExperiment(createWidgetExperiment(WIDGET_TEXTS[locale.value]));
const { snapshot } = experiment;

const presentation = computed(() => WIDGET_PRESENTATION[locale.value]);
const previewLabels = computed(() => WIDGET_PREVIEW_LABELS[locale.value]);
</script>
