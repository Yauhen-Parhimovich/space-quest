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
import { computed } from 'vue';

import { createWidgetExperiment, WidgetPreview } from '@modules/framework-agnostic';
import { LabWorkspace, useExperiment } from '@modules/lab';
import type { WorkspaceTab } from '@modules/lab';

import {
  WIDGET_PRESENTATION,
  WIDGET_PREVIEW_LABELS,
  WIDGET_TEXTS,
} from './LabWidgetDemo.constants.ts';
import type { LabWidgetDemoProps } from './LabWidgetDemo.types.ts';

/**
 * Песочница Framework-agnostic UI (KB L06). Тексты фиксируются при создании сессии, поэтому хост
 * пересоздаёт компонент при смене локали.
 */
const props = defineProps<LabWidgetDemoProps>();
const tab = defineModel<WorkspaceTab>('tab', { required: true });

const experiment = useExperiment(createWidgetExperiment(WIDGET_TEXTS[props.locale]));
const { snapshot } = experiment;

const presentation = computed(() => WIDGET_PRESENTATION[props.locale]);
const previewLabels = computed(() => WIDGET_PREVIEW_LABELS[props.locale]);
</script>
