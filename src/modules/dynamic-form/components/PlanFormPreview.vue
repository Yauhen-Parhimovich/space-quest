<template>
  <div class="plan-form-preview">
    <ol class="plan-form-preview__steps" :aria-label="labels.progress">
      <li
        v-for="step in steps"
        :key="step.id"
        :class="step.classes"
        :aria-current="step.ariaCurrent"
      >
        <span class="plan-form-preview__index dq-mono">{{ step.index }}</span>
        <span class="plan-form-preview__name">{{ step.label }}</span>
        <span class="plan-form-preview__state dq-caption">{{ step.stateLabel }}</span>
      </li>
    </ol>

    <p class="plan-form-preview__status" role="status">
      <app-status-badge :tone="status.tone">{{ status.label }}</app-status-badge>
    </p>

    <h4 class="plan-form-preview__title dq-caption">{{ labels.record }}</h4>
    <dl class="plan-form-preview__record">
      <div v-for="row in rows" :key="row.id" class="plan-form-preview__row">
        <dt class="dq-caption">{{ row.label }}</dt>
        <dd class="dq-mono">{{ row.value }}</dd>
      </div>
    </dl>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppStatusBadge, Tone } from '@shared/ui';

import { StepState } from '../model';
import type { PlanFormPreviewProps } from './PlanFormPreview.types.ts';

/** Визуализация формы: прогресс по шагам, итог проверки и запись, которая будет сохранена. */
const { output, texts, labels } = defineProps<PlanFormPreviewProps>();

const steps = computed(() =>
  output.steps.map((step, index) => ({
    id: step.id,
    index: String(index + 1).padStart(2, '0'),
    label: texts.steps[step.id],
    stateLabel: labels.states[step.state],
    ariaCurrent: step.state === StepState.CURRENT ? ('step' as const) : undefined,
    classes: [
      'plan-form-preview__step',
      `plan-form-preview__step--${step.state}`,
      { 'plan-form-preview__step--invalid': step.errors > 0 },
    ],
  })),
);

const status = computed(() => {
  if (output.canSubmit) {
    return { tone: Tone.SUCCESS, label: labels.ready };
  }
  if (output.blocked) {
    return { tone: Tone.DANGER, label: labels.blocked };
  }
  return { tone: Tone.NEUTRAL, label: labels.pending };
});

const rows = computed(() => {
  const { record } = output;
  return [
    { id: 'id', label: labels.id, value: record.id ?? labels.newRecord },
    { id: 'status', label: texts.fields.status.label, value: texts.statuses[record.status] },
    { id: 'name', label: texts.fields.name.label, value: record.values.name },
    { id: 'plan', label: texts.fields.plan.label, value: texts.plans[record.values.plan] },
    { id: 'resources', label: texts.fields.resources.label, value: record.values.resources },
    {
      id: 'limit',
      label: texts.fields.limit.label,
      value: `${record.values.limit} / ${output.limitCap}`,
    },
    { id: 'usage', label: labels.usage, value: `${output.usage}%` },
  ];
});
</script>

<style scoped src="./PlanFormPreview.css" />
