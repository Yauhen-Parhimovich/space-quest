<template>
  <div class="journal-screen">
    <screen-header v-bind="header" />
    <p class="journal-screen__note dq-body-sm">{{ labels.note }}</p>
    <app-card class="journal-screen__summary">
      <p class="dq-eyebrow">{{ labels.rankLabel }}</p>
      <h2 class="dq-heading-md">{{ rankTitle }}</h2>
      <label class="journal-screen__progress dq-body-sm">
        {{ labels.percentLabel }}: {{ percentText }}
        <progress class="journal-screen__bar" max="100" :value="summary.percent" />
      </label>
      <dl class="journal-screen__stats">
        <div v-for="stat in stats" :key="stat.id" class="journal-screen__stat">
          <dt class="dq-body-sm">{{ stat.label }}</dt>
          <dd class="dq-heading-sm">{{ stat.value }}</dd>
        </div>
      </dl>
    </app-card>
    <section class="journal-screen__milestones" aria-labelledby="journal-milestones-title">
      <h2 id="journal-milestones-title" class="dq-heading-md">{{ labels.milestonesTitle }}</h2>
      <ul class="journal-screen__grid">
        <app-card v-for="item in milestones" :key="item.id" tag="li">
          <h3 class="dq-heading-sm">{{ item.title }}</h3>
          <p class="journal-screen__description dq-body-sm">{{ item.description }}</p>
          <p class="dq-eyebrow">{{ item.state }}</p>
        </app-card>
      </ul>
    </section>
    <div class="journal-screen__reset">
      <app-button :variant="ButtonVariant.QUIET" @click="handleReset">
        {{ labels.reset }}
      </app-button>
      <p class="dq-body-sm" role="status">{{ resetStatus }}</p>
    </div>
    <screen-actions :professional-label="labels.professional" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import { AppButton, AppCard, ButtonVariant } from '@shared/ui';

import { ScreenActions, ScreenHeader } from '../components';
import { useSpaceContext } from '../composables';
import { buildJournalSummary } from '../journal';
import { findLabDemo } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import type { JournalStats } from '../journal';

/**
 * Журнал исследователя: ранг, процент исследования и вехи по локальному прогрессу. Сброс
 * чистит только игровые данные этого браузера.
 */
const { content, texts } = useSpaceContext();
const progress = useProgressStore();

const wasReset = ref(false);

const header = computed(() => texts.planned.journal);

const labels = computed(() => ({ ...texts.journal, professional: texts.professional }));

/** Эксперименты, которые можно запустить, — только они засчитываются в прогресс. */
const totalExperiments = computed(
  () => content.labs.filter((lab) => findLabDemo(lab.id) !== undefined).length,
);

const journalStats = computed<JournalStats>(() => ({
  visitedSectors: content.sectors.filter((sector) =>
    progress.checkRecorded(ProgressEventType.SECTOR_VISIT, sector.id),
  ).length,
  totalSectors: content.sectors.length,
  inspectedCases: progress.countEvents(ProgressEventType.CASE_INSPECTED),
  totalCases: content.caseStudies.length,
  experiments: progress.countEvents(ProgressEventType.LAB_EXPERIMENT),
  totalExperiments: totalExperiments.value,
  scans: progress.countEvents(ProgressEventType.SCAN),
  secrets: progress.countEvents(ProgressEventType.SECRET_FOUND),
}));

const summary = computed(() => buildJournalSummary(journalStats.value));

const rankTitle = computed(() => texts.journal.ranks[summary.value.rank]);

const percentText = computed(() => `${summary.value.percent}%`);

const stats = computed(() => {
  const value = journalStats.value;
  const opened = summary.value.milestones.filter((item) => item.done).length;
  const names = texts.journal.stats;
  return [
    { id: 'sectors', label: names.sectors, value: `${value.visitedSectors}/${value.totalSectors}` },
    { id: 'cases', label: names.cases, value: `${value.inspectedCases}/${value.totalCases}` },
    {
      id: 'experiments',
      label: names.experiments,
      value: `${value.experiments}/${value.totalExperiments}`,
    },
    {
      id: 'milestones',
      label: names.milestones,
      value: `${opened}/${summary.value.milestones.length}`,
    },
  ];
});

const milestones = computed(() =>
  summary.value.milestones.map((item) => {
    const { title, description } = texts.journal.milestones[item.id];
    return {
      id: item.id,
      title,
      description,
      state: item.done ? texts.journal.opened : texts.journal.locked,
    };
  }),
);

const resetStatus = computed(() => (wasReset.value ? texts.journal.resetDone : ''));

function handleReset(): void {
  progress.resetProgress();
  wasReset.value = true;
}
</script>

<style scoped src="./JournalScreen.css" />
