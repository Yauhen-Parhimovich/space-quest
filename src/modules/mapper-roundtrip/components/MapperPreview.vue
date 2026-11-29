<template>
  <div class="mapper-preview">
    <p class="mapper-preview__status" role="status">
      <app-status-badge :tone="status.tone">{{ status.label }}</app-status-badge>
    </p>

    <div class="mapper-preview__panes">
      <section v-for="pane in panes" :key="pane.id" class="mapper-preview__pane">
        <h4 class="mapper-preview__title dq-caption">{{ pane.title }}</h4>
        <pre class="mapper-preview__code dq-mono">{{ pane.code }}</pre>
      </section>
    </div>

    <section class="mapper-preview__pane">
      <h4 class="mapper-preview__title dq-caption">{{ labels.checks }}</h4>
      <ul class="mapper-preview__checks">
        <li v-for="check in checks" :key="check.id" class="mapper-preview__check">
          <p class="mapper-preview__check-name">
            {{ check.name }}
            <app-status-badge :tone="check.tone">{{ check.verdict }}</app-status-badge>
          </p>
          <table v-if="check.hasDiffs" class="mapper-preview__table">
            <thead>
              <tr>
                <th scope="col">{{ labels.path }}</th>
                <th scope="col">{{ labels.expected }}</th>
                <th scope="col">{{ labels.received }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="diff in check.diffs" :key="diff.path">
                <th scope="row" class="dq-mono">{{ diff.path }}</th>
                <td class="dq-mono">{{ diff.expected }}</td>
                <td class="dq-mono">{{ diff.received }}</td>
              </tr>
            </tbody>
          </table>
        </li>
      </ul>
    </section>

    <section class="mapper-preview__report">
      <table v-if="hasChanges" class="mapper-preview__table">
        <caption class="mapper-preview__title dq-caption">
          {{
            labels.changes
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col">{{ labels.path }}</th>
            <th scope="col">{{ labels.payload }}</th>
            <th scope="col">{{ labels.dtoOut }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="change in output.changes" :key="change.path">
            <th scope="row" class="dq-mono">{{ change.path }}</th>
            <td class="dq-mono">{{ change.expected }}</td>
            <td class="dq-mono">{{ change.received }}</td>
          </tr>
        </tbody>
      </table>
      <p v-else class="mapper-preview__empty">{{ labels.noChanges }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppStatusBadge, Tone } from '@shared/ui';

import type { MapperPreviewProps } from './MapperPreview.types.ts';

/** Визуализация маппера: DTO → форма → DTO, проверки как в unit-тестах и нормализация. */
const { output, labels } = defineProps<MapperPreviewProps>();

function toJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

function getTone(passed: boolean): Tone {
  return passed ? Tone.SUCCESS : Tone.DANGER;
}

const allPassed = computed(() => output.checks.every(({ passed }) => passed));

const status = computed(() => ({
  tone: getTone(allPassed.value),
  label: allPassed.value ? labels.passed : labels.failed,
}));

const formCode = computed(() =>
  output.result.ok
    ? toJson(output.result.value)
    : `${labels.error}: ${output.result.error.path} = ${output.result.error.received}`,
);

const panes = computed(() => [
  { id: 'payload', title: labels.payload, code: toJson(output.payload) },
  { id: 'form', title: labels.form, code: formCode.value },
  {
    id: 'dto-out',
    title: labels.dtoOut,
    code: output.dtoOut === null ? labels.noDto : toJson(output.dtoOut),
  },
]);

const checks = computed(() =>
  output.checks.map(({ id, passed, diffs }) => ({
    id,
    name: labels.checkNames[id],
    tone: getTone(passed),
    verdict: passed ? labels.pass : labels.fail,
    hasDiffs: diffs.length > 0,
    diffs,
  })),
);

const hasChanges = computed(() => output.changes.length > 0);
</script>

<style scoped src="./MapperPreview.css" />
