<template>
  <div class="contract-drift-preview">
    <p class="contract-drift-preview__status" role="status">
      <app-status-badge :tone="decision.tone">{{ decision.label }}</app-status-badge>
    </p>

    <div class="contract-drift-preview__panes">
      <section class="contract-drift-preview__pane">
        <h4 class="contract-drift-preview__title dq-caption">{{ labels.payload }}</h4>
        <pre class="contract-drift-preview__code dq-mono">{{ payloadJson }}</pre>
      </section>

      <section class="contract-drift-preview__pane">
        <h4 class="contract-drift-preview__title dq-caption">{{ labels.card }}</h4>
        <dl v-if="hasCard" class="contract-drift-preview__card">
          <div v-for="row in rows" :key="row.field" :class="row.classes">
            <dt class="contract-drift-preview__term">{{ row.label }}</dt>
            <dd class="contract-drift-preview__value dq-mono">{{ row.value }}</dd>
          </div>
        </dl>
        <p v-else class="contract-drift-preview__empty">{{ labels.blocked }}</p>
      </section>
    </div>

    <section class="contract-drift-preview__report">
      <table v-if="hasProblems" class="contract-drift-preview__table">
        <caption class="contract-drift-preview__title dq-caption">
          {{
            labels.report
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col">{{ labels.path }}</th>
            <th scope="col">{{ labels.kind }}</th>
            <th scope="col">{{ labels.expected }}</th>
            <th scope="col">{{ labels.received }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="problem in problems" :key="problem.path">
            <th scope="row" class="dq-mono">{{ problem.path }}</th>
            <td>
              {{ problem.kindLabel }}
              <app-tag v-if="problem.fatal">{{ labels.fatal }}</app-tag>
            </td>
            <td class="dq-mono">{{ problem.expected }}</td>
            <td class="dq-mono">{{ problem.received }}</td>
          </tr>
        </tbody>
      </table>
      <p v-else class="contract-drift-preview__empty">{{ labels.noProblems }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppStatusBadge, AppTag, Tone } from '@shared/ui';

import { ContractDecision } from '../model';
import type { ContractDriftPreviewProps } from './ContractDriftPreview.types.ts';

/** Визуализация проверки контракта: ответ, карточка по валидным полям и отчёт о нарушениях. */
const { output, labels } = defineProps<ContractDriftPreviewProps>();

const decisionTones: Readonly<Record<ContractDecision, Tone>> = {
  [ContractDecision.ACCEPTED]: Tone.SUCCESS,
  [ContractDecision.DEGRADED]: Tone.PLANNED,
  [ContractDecision.BLOCKED]: Tone.DANGER,
};

const decision = computed(() => ({
  tone: decisionTones[output.decision],
  label: labels.decisions[output.decision],
}));

const payloadJson = computed(() => JSON.stringify(output.payload, null, 2));

const hasCard = computed(() => output.rows.length > 0);

const rows = computed(() =>
  output.rows.map(({ field, value }) => ({
    field,
    label: labels.fields[field],
    value: value ?? labels.fallback,
    classes: {
      'contract-drift-preview__row': true,
      'contract-drift-preview__row--fallback': value === null,
    },
  })),
);

const hasProblems = computed(() => output.problems.length > 0);

const problems = computed(() =>
  output.problems.map(({ path, kind, expected, received, fatal }) => ({
    path,
    kindLabel: labels.kinds[kind],
    expected,
    received,
    fatal,
  })),
);
</script>

<style scoped src="./ContractDriftPreview.css" />
