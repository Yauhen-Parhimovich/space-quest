<template>
  <section class="lab-state-inspector" :aria-labelledby="headingId">
    <div class="lab-state-inspector__head">
      <h3 :id="headingId" class="dq-eyebrow">{{ labels.inspector }}</h3>
      <div class="lab-state-inspector__status" role="status">
        <app-status-badge :tone="statusTone">{{ statusLabel }}</app-status-badge>
        <app-tag v-if="snapshot.dirty">{{ labels.dirty }}</app-tag>
      </div>
    </div>

    <h4 class="lab-state-inspector__title dq-caption">{{ labels.state }}</h4>
    <pre class="lab-state-inspector__code" tabindex="0" :aria-label="labels.state">{{
      stateJson
    }}</pre>

    <template v-if="hasIssues">
      <h4 class="lab-state-inspector__title dq-caption">{{ labels.issues }}</h4>
      <ul class="lab-state-inspector__issues">
        <li v-for="issue in snapshot.issues" :key="issue.code" :class="getIssueClasses(issue)">
          <span class="dq-mono">{{ issue.code }}</span> — {{ issue.message }}
        </li>
      </ul>
    </template>

    <h4 class="lab-state-inspector__title dq-caption">{{ labels.log }}</h4>
    <ol v-if="hasLog" class="lab-state-inspector__log dq-mono">
      <li v-for="entry in snapshot.log" :key="entry.revision">{{ getLogText(entry) }}</li>
    </ol>
    <p v-else class="lab-state-inspector__empty dq-caption">{{ labels.emptyLog }}</p>
  </section>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue';

import { AppStatusBadge, AppTag, Tone } from '@shared/ui';

import type { ExperimentIssue, ExperimentLogEntry } from '../model';
import type { LabStateInspectorProps } from './LabStateInspector.types.ts';

/** Инспектор состояния: статус инвариантов, вход и производное состояние, проблемы и журнал. */
const { snapshot, labels } = defineProps<LabStateInspectorProps>();

const headingId = useId();

const statusTone = computed(() => (snapshot.valid ? Tone.SUCCESS : Tone.DANGER));

const statusLabel = computed(() => (snapshot.valid ? labels.valid : labels.invalid));

const stateJson = computed(() =>
  JSON.stringify({ input: snapshot.input, output: snapshot.output }, null, 2),
);

const hasIssues = computed(() => snapshot.issues.length > 0);

const hasLog = computed(() => snapshot.log.length > 0);

function getIssueClasses(issue: ExperimentIssue): string[] {
  return ['lab-state-inspector__issue', `lab-state-inspector__issue--${issue.severity}`];
}

function getLogText(entry: ExperimentLogEntry): string {
  const parts = [`#${entry.revision}`, labels.actions[entry.action]];
  if (entry.target !== undefined) {
    parts.push(
      entry.value === undefined ? entry.target : `${entry.target} = ${String(entry.value)}`,
    );
  }
  return parts.join(' · ');
}
</script>

<style scoped src="./LabStateInspector.css" />
