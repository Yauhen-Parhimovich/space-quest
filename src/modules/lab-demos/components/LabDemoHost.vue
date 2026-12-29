<template>
  <component :is="demoComponent" v-model:tab="tab" :locale="locale" :labels="labels" />
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue';
import type { Component } from 'vue';

import type { WorkspaceTab } from '@modules/lab';

import { LabDemo } from '../model';
import type { LabDemoHostProps } from './LabDemoHost.types.ts';

/**
 * Песочница по ID. Обвязки грузятся лениво: модули экспериментов и их тексты не должны попадать
 * в начальный бандл приложения. Тексты фиксируются при создании сессии, поэтому при смене локали
 * владелец пересоздаёт хост (`:key="locale"`).
 */
const props = defineProps<LabDemoHostProps>();
const tab = defineModel<WorkspaceTab>('tab', { required: true });

const demoComponents: Readonly<Record<LabDemo, Component>> = {
  [LabDemo.PLAN_FORM]: defineAsyncComponent(async () => import('./LabPlanFormDemo.vue')),
  [LabDemo.API_ADAPTER]: defineAsyncComponent(async () => import('./LabApiAdapterDemo.vue')),
  [LabDemo.CONTRACT_DRIFT]: defineAsyncComponent(async () => import('./LabContractDriftDemo.vue')),
  [LabDemo.ASYNC_RACE]: defineAsyncComponent(async () => import('./LabAsyncRaceDemo.vue')),
  [LabDemo.MAPPER]: defineAsyncComponent(async () => import('./LabMapperDemo.vue')),
  [LabDemo.WIDGET]: defineAsyncComponent(async () => import('./LabWidgetDemo.vue')),
  [LabDemo.URL_STATE]: defineAsyncComponent(async () => import('./LabUrlStateDemo.vue')),
  [LabDemo.MATRIX]: defineAsyncComponent(async () => import('./LabMatrixDemo.vue')),
  [LabDemo.NEBULA]: defineAsyncComponent(async () => import('./LabNebulaDemo.vue')),
};

const demoComponent = computed(() => demoComponents[props.demo]);
</script>
