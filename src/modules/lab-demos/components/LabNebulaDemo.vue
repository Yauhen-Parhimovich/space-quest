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
      <nebula-preview :output="snapshot.output" :labels="previewLabels" />
    </template>
  </lab-workspace>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { LabWorkspace, useExperiment } from '@modules/lab';
import {
  createNebulaExperiment,
  NEBULA_FRAGMENT_SHADER,
  NebulaPreview,
} from '@modules/shader-nebula';
import type { WorkspaceTab } from '@modules/lab';

import {
  NEBULA_PRESENTATION,
  NEBULA_PREVIEW_LABELS,
  NEBULA_TEXTS,
} from './LabNebulaDemo.constants.ts';
import type { LabNebulaDemoProps } from './LabNebulaDemo.types.ts';

/**
 * Песочница «Шейдер-туманность» (L13, творческий отсек). Тексты фиксируются при создании сессии,
 * поэтому хост пересоздаёт компонент при смене локали.
 */
const props = defineProps<LabNebulaDemoProps>();
const tab = defineModel<WorkspaceTab>('tab', { required: true });

const experiment = useExperiment(createNebulaExperiment(NEBULA_TEXTS[props.locale]));
const { snapshot } = experiment;

/** Настоящий текст шейдера, а не пересказ: вкладка «Код» показывает то, что рисует холст. */
const sources = [{ id: 'fragment', label: 'nebula.frag', code: NEBULA_FRAGMENT_SHADER }];

const presentation = computed(() => ({ ...NEBULA_PRESENTATION[props.locale], sources }));
const previewLabels = computed(() => NEBULA_PREVIEW_LABELS[props.locale]);
</script>
