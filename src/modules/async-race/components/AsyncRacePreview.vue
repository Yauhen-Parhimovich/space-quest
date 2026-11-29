<template>
  <div class="async-race-preview">
    <p class="async-race-preview__status" role="status">
      <app-status-badge :tone="status.tone">{{ status.label }}</app-status-badge>
    </p>

    <div class="async-race-preview__panes">
      <section class="async-race-preview__pane">
        <dl class="async-race-preview__queries">
          <div class="async-race-preview__query">
            <dt class="async-race-preview__term">{{ labels.typed }}</dt>
            <dd class="async-race-preview__value dq-mono">{{ output.latestQuery }}</dd>
          </div>
          <div :class="shownClasses">
            <dt class="async-race-preview__term">{{ labels.shown }}</dt>
            <dd class="async-race-preview__value dq-mono">{{ shownQuery }}</dd>
          </div>
        </dl>
      </section>

      <section class="async-race-preview__pane">
        <h4 class="async-race-preview__title dq-caption">{{ labels.results }}</h4>
        <ul v-if="hasResults" class="async-race-preview__results">
          <li v-for="result in output.results" :key="result" class="dq-mono">{{ result }}</li>
        </ul>
        <p v-else class="async-race-preview__empty">{{ labels.noResults }}</p>
      </section>
    </div>

    <section class="async-race-preview__pane">
      <h4 class="async-race-preview__title dq-caption">{{ labels.timeline }}</h4>
      <ol class="async-race-preview__tracks">
        <li v-for="track in tracks" :key="track.requestId" :class="track.classes">
          <span class="async-race-preview__track-label dq-mono">{{ track.label }}</span>
          <span class="async-race-preview__lane" aria-hidden="true">
            <span class="async-race-preview__bar" :style="track.style" />
          </span>
          <span class="async-race-preview__outcome">{{ track.outcome }}</span>
        </li>
      </ol>
    </section>

    <section class="async-race-preview__report">
      <table class="async-race-preview__table">
        <caption class="async-race-preview__title dq-caption">
          {{
            labels.events
          }}
        </caption>
        <thead>
          <tr>
            <th scope="col">{{ labels.time }}</th>
            <th scope="col">{{ labels.request }}</th>
            <th scope="col">{{ labels.event }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="event in events" :key="event.key">
            <td class="dq-mono">{{ event.time }}</td>
            <th scope="row" class="dq-mono">{{ event.request }}</th>
            <td>{{ event.kind }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppStatusBadge, Tone } from '@shared/ui';

import type { AsyncRacePreviewProps } from './AsyncRacePreview.types.ts';

/** Визуализация гонки ответов: что введено и что на экране, шкала запросов и журнал событий. */
const { output, labels } = defineProps<AsyncRacePreviewProps>();

const status = computed(() =>
  output.stale
    ? { tone: Tone.DANGER, label: labels.stale }
    : { tone: Tone.SUCCESS, label: labels.fresh },
);

const shownQuery = computed(() => output.shownQuery ?? labels.nothing);

const shownClasses = computed(() => ({
  'async-race-preview__query': true,
  'async-race-preview__query--stale': output.stale,
}));

const hasResults = computed(() => output.results.length > 0);

function toPercent(time: number): string {
  return `${output.duration === 0 ? 0 : (time / output.duration) * 100}%`;
}

function formatRequest(requestId: number, query: string): string {
  return `#${requestId} ${query}`;
}

const tracks = computed(() =>
  output.tracks.map(({ requestId, query, start, end, outcome }) => ({
    requestId,
    label: formatRequest(requestId, query),
    outcome: labels.outcomes[outcome],
    style: { '--track-start': toPercent(start), '--track-size': toPercent(end - start) },
    classes: ['async-race-preview__track', `async-race-preview__track--${outcome}`],
  })),
);

const events = computed(() =>
  output.events.map(({ time, requestId, query, kind }) => ({
    key: `${requestId}-${kind}`,
    time: `${time} ${labels.ms}`,
    request: formatRequest(requestId, query),
    kind: labels.kinds[kind],
  })),
);
</script>

<style scoped src="./AsyncRacePreview.css" />
