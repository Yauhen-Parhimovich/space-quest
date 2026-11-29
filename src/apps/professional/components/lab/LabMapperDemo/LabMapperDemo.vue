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
import { useLabLabels, useRouteHashModel } from '~/composables';
import { LAB_WORKSPACE_TABS } from '~/model';
import { computed } from 'vue';

import { LabWorkspace, useExperiment, WorkspaceTab } from '@modules/lab';
import { createMapperExperiment, MapperPreview } from '@modules/mapper-roundtrip';

import {
  MAPPER_PRESENTATION,
  MAPPER_PREVIEW_LABELS,
  MAPPER_TEXTS,
} from './LabMapperDemo.constants.ts';

/**
 * Песочница Mapper Round-trip (KB L03). Тексты фиксируются при создании сессии, поэтому страница
 * пересоздаёт компонент при смене локали.
 */
const { locale } = useI18n();
const labels = useLabLabels();
const tab = useRouteHashModel(LAB_WORKSPACE_TABS, WorkspaceTab.DEMO);

const experiment = useExperiment(createMapperExperiment(MAPPER_TEXTS[locale.value]));
const { snapshot } = experiment;

const presentation = computed(() => MAPPER_PRESENTATION[locale.value]);
const previewLabels = computed(() => MAPPER_PREVIEW_LABELS[locale.value]);
</script>
