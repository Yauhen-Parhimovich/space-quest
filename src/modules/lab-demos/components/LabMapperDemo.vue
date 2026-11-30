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
      <mapper-preview :output="snapshot.output" :labels="previewLabels" />
    </template>
  </lab-workspace>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { LabWorkspace, useExperiment } from '@modules/lab';
import { createMapperExperiment, MapperPreview } from '@modules/mapper-roundtrip';
import type { WorkspaceTab } from '@modules/lab';

import {
  MAPPER_PRESENTATION,
  MAPPER_PREVIEW_LABELS,
  MAPPER_TEXTS,
} from './LabMapperDemo.constants.ts';
import type { LabMapperDemoProps } from './LabMapperDemo.types.ts';

/**
 * Песочница Mapper Round-trip (KB L03). Тексты фиксируются при создании сессии, поэтому хост
 * пересоздаёт компонент при смене локали.
 */
const props = defineProps<LabMapperDemoProps>();
const tab = defineModel<WorkspaceTab>('tab', { required: true });

const experiment = useExperiment(createMapperExperiment(MAPPER_TEXTS[props.locale]));
const { snapshot } = experiment;

const presentation = computed(() => MAPPER_PRESENTATION[props.locale]);
const previewLabels = computed(() => MAPPER_PREVIEW_LABELS[props.locale]);
</script>
