<template>
  <div class="api-adapter-preview">
    <ol class="api-adapter-preview__layers" :aria-label="labels.pipeline">
      <li v-for="layer in layers" :key="layer.id" :class="layer.classes">
        <span class="api-adapter-preview__layer-name">{{ layer.label }}</span>
        <app-status-badge :tone="layer.tone">{{ layer.stateLabel }}</app-status-badge>
      </li>
    </ol>

    <p class="api-adapter-preview__status" role="status">
      <app-status-badge :tone="status.tone">{{ status.label }}</app-status-badge>
    </p>

    <div class="api-adapter-preview__panes">
      <section class="api-adapter-preview__pane">
        <h4 class="api-adapter-preview__title dq-caption">{{ labels.transport }}</h4>
        <pre class="api-adapter-preview__code dq-mono">{{ payloadJson }}</pre>
      </section>
      <section class="api-adapter-preview__pane">
        <h4 class="api-adapter-preview__title dq-caption">{{ labels.domain }}</h4>
        <pre class="api-adapter-preview__code dq-mono">{{ domainJson }}</pre>
      </section>
    </div>

    <section v-if="hasData" class="api-adapter-preview__table-wrap">
      <table class="api-adapter-preview__table">
        <caption class="api-adapter-preview__title dq-caption">
          {{
            labels.table
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col">{{ labels.category }}</th>
            <th scope="col">{{ labels.quantity }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.category" :class="row.classes">
            <th scope="row" class="dq-mono">{{ row.category }}</th>
            <td class="dq-mono">
              {{ row.quantity }}
              <app-tag v-if="row.edited">{{ labels.edited }}</app-tag>
            </td>
          </tr>
        </tbody>
      </table>

      <h4 class="api-adapter-preview__title dq-caption">{{ requestTitle }}</h4>
      <pre class="api-adapter-preview__code dq-mono">{{ requestJson }}</pre>
    </section>
    <p v-else class="api-adapter-preview__empty">{{ labels.noData }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppStatusBadge, AppTag, Tone } from '@shared/ui';

import { LayerState } from '../model';
import type { ApiAdapterPreviewProps } from './ApiAdapterPreview.types.ts';

/** Визуализация адаптации: затронутые слои, транспорт и доменная модель, таблица и запрос. */
const { output, texts, labels } = defineProps<ApiAdapterPreviewProps>();

const layerTones: Readonly<Record<LayerState, Tone>> = {
  [LayerState.STABLE]: Tone.SUCCESS,
  [LayerState.CHANGED]: Tone.ACCENT,
  [LayerState.FAILED]: Tone.DANGER,
  [LayerState.REVISE]: Tone.PLANNED,
  [LayerState.SKIPPED]: Tone.NEUTRAL,
};

const layers = computed(() =>
  output.layers.map(({ layer, state }) => ({
    id: layer,
    label: labels.layers[layer],
    stateLabel: labels.states[state],
    tone: layerTones[state],
    classes: ['api-adapter-preview__layer', `api-adapter-preview__layer--${state}`],
  })),
);

const status = computed(() =>
  output.result.ok
    ? { tone: Tone.SUCCESS, label: labels.stable }
    : { tone: Tone.DANGER, label: labels.failures[output.result.failure.stage] },
);

const payloadJson = computed(() => toJson(output.payload));

const domainJson = computed(() =>
  toJson(output.result.ok ? output.result.allocation : output.result.failure.problems),
);

const hasData = computed(() => output.request !== null);

const rows = computed(() =>
  output.rows.map((row) => ({
    ...row,
    classes: { 'api-adapter-preview__row--edited': row.edited },
  })),
);

const requestTitle = computed(() =>
  output.request === null
    ? labels.request
    : `${labels.request} · ${texts.contracts[output.request.contract]}`,
);

const requestJson = computed(() => toJson(output.request?.body ?? null));

function toJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}
</script>

<style scoped src="./ApiAdapterPreview.css" />
