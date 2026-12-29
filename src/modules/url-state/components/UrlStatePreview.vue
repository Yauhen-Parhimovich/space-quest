<template>
  <div class="url-state-preview">
    <form class="url-state-preview__bar" @submit.prevent="handleSubmit">
      <app-button
        :variant="ButtonVariant.SECONDARY"
        :size="ButtonSize.SM"
        :disabled="isBackDisabled"
        @click="handleBack"
      >
        <span aria-hidden="true">←</span> {{ labels.back }}
      </app-button>
      <app-button
        :variant="ButtonVariant.SECONDARY"
        :size="ButtonSize.SM"
        :disabled="isForwardDisabled"
        @click="handleForward"
      >
        {{ labels.forward }} <span aria-hidden="true">→</span>
      </app-button>
      <label class="url-state-preview__address">
        <span class="dq-visually-hidden">{{ labels.address }}</span>
        <input v-model="draft" class="url-state-preview__input dq-mono" type="text" />
      </label>
      <app-button :type="ButtonType.SUBMIT" :size="ButtonSize.SM">{{ labels.open }}</app-button>
    </form>

    <ul v-if="hasProblems" class="url-state-preview__problems" :aria-label="labels.problems">
      <li v-for="problem in problems" :key="problem.key" class="url-state-preview__problem">
        <span class="dq-mono">{{ problem.text }}</span>
        <app-tag>{{ problem.kind }}</app-tag>
      </li>
    </ul>

    <section class="url-state-preview__list">
      <p class="url-state-preview__summary" role="status">{{ summary }}</p>
      <div v-if="hasRows" class="url-state-preview__report">
        <table class="url-state-preview__table">
          <thead>
            <tr>
              <th scope="col">{{ labels.id }}</th>
              <th scope="col">{{ labels.title }}</th>
              <th scope="col">{{ labels.status }}</th>
              <th scope="col">{{ labels.priority }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <th scope="row" class="url-state-preview__id dq-mono">{{ row.id }}</th>
              <td>{{ row.title }}</td>
              <td>{{ row.status }}</td>
              <td class="dq-mono">{{ row.priority }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="url-state-preview__empty">{{ labels.empty }}</p>
    </section>

    <section class="url-state-preview__list">
      <h4 class="url-state-preview__title dq-caption">{{ labels.history }}</h4>
      <ol class="url-state-preview__history">
        <li
          v-for="entry in entries"
          :key="entry.key"
          :class="entry.classes"
          :aria-current="entry.current"
        >
          <span class="dq-mono">{{ entry.url }}</span>
        </li>
      </ol>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';

import { AppButton, AppTag, ButtonSize, ButtonType, ButtonVariant } from '@shared/ui';

import type { UrlStatePreviewEmits, UrlStatePreviewProps } from './UrlStatePreview.types.ts';

/** Адресная строка с историей, выборка по состоянию из URL и проблемы разбора ссылки. */
const { output, history, problems: queryProblems, labels } = defineProps<UrlStatePreviewProps>();
const emit = defineEmits<UrlStatePreviewEmits>();

const draft = shallowRef('');

const isBackDisabled = computed(() => history.index === 0);
const isForwardDisabled = computed(() => history.index >= history.entries.length - 1);

const hasProblems = computed(() => queryProblems.length > 0);
const problems = computed(() =>
  queryProblems.map(({ key, raw, kind }) => ({
    key,
    text: `${key}=${raw}`,
    kind: labels.kinds[kind],
  })),
);

const summary = computed(
  () =>
    `${labels.page} ${output.page} ${labels.of} ${output.pageCount} · ${output.total} ${labels.tasks}`,
);

const hasRows = computed(() => output.rows.length > 0);
const rows = computed(() =>
  output.rows.map(({ id, title, status, priority }) => ({
    id,
    title,
    status: labels.statuses[status],
    priority,
  })),
);

function formatUrl(url: string): string {
  return url === '' ? labels.defaultUrl : url;
}

const entries = computed(() =>
  history.entries.map((url, index) => ({
    key: `${index}${url}`,
    url: formatUrl(url),
    current: index === history.index ? ('step' as const) : undefined,
    classes: {
      'url-state-preview__entry': true,
      'url-state-preview__entry--current': index === history.index,
    },
  })),
);

function handleSubmit(): void {
  emit('open-link', draft.value);
}

function handleBack(): void {
  emit('back');
}

function handleForward(): void {
  emit('forward');
}

watch(
  () => output.url,
  (url) => {
    draft.value = `/lab/url-state${url}`;
  },
  { immediate: true },
);
</script>

<style scoped src="./UrlStatePreview.css" />
