<template>
  <lab-workspace
    v-model:tab="tab"
    :definition="experiment.definition"
    :snapshot="snapshot"
    :presentation="presentation"
    :labels="labels"
    @control-change="lab.handleControlChange"
    @fixture-select="lab.handleFixtureSelect"
    @reset="lab.handleReset"
  >
    <template #visual>
      <url-state-preview
        :output="snapshot.output"
        :history="history"
        :problems="problems"
        :labels="previewLabels"
        @back="lab.handleBack"
        @forward="lab.handleForward"
        @open-link="lab.handleOpenLink"
      />
    </template>
  </lab-workspace>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { LabWorkspace } from '@modules/lab';
import { UrlStatePreview, useUrlStateLab } from '@modules/url-state';
import type { WorkspaceTab } from '@modules/lab';

import {
  URL_STATE_PRESENTATION,
  URL_STATE_PREVIEW_LABELS,
  URL_STATE_TEXTS,
} from './LabUrlStateDemo.constants.ts';
import type { LabUrlStateDemoProps } from './LabUrlStateDemo.types.ts';

/**
 * Песочница URL State Explorer (KB L04). История и адресная строка — внутри песочницы: настоящий
 * URL страницы хранит только вкладку воркспейса. Тексты фиксируются при создании, поэтому
 * пересоздаёт компонент при смене локали.
 */
const props = defineProps<LabUrlStateDemoProps>();
const tab = defineModel<WorkspaceTab>('tab', { required: true });

const lab = useUrlStateLab(URL_STATE_TEXTS[props.locale]);
const { experiment, history, problems } = lab;
const { snapshot } = experiment;

const presentation = computed(() => URL_STATE_PRESENTATION[props.locale]);
const previewLabels = computed(() => URL_STATE_PREVIEW_LABELS[props.locale]);
</script>
