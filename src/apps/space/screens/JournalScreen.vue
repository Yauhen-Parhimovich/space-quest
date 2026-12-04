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
    <section class="journal-screen__achievements" aria-labelledby="journal-achievements-title">
      <h2 id="journal-achievements-title" class="dq-heading-md">{{ labels.achievementsTitle }}</h2>
      <ul class="journal-screen__grid">
        <app-card v-for="item in achievements" :key="item.id" tag="li">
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
import { useJournalStats, useSpaceContext } from '../composables';
import { buildJournalSummary } from '../journal';
import { useProgressStore } from '../progress';
import type { JournalAchievement, MetricCount } from '../journal';

/**
 * Журнал исследователя: ранг, процент исследования и достижения по локальному прогрессу.
 * Скрытые достижения до открытия показываются без названия. Сброс чистит только игровые данные
 * этого браузера.
 */
const { texts } = useSpaceContext();
const progress = useProgressStore();
const journalStats = useJournalStats();

const wasReset = ref(false);

const header = computed(() => texts.planned.journal);

const labels = computed(() => ({ ...texts.journal, professional: texts.professional }));

const summary = computed(() => buildJournalSummary(journalStats.value));

const rankTitle = computed(() => texts.journal.ranks[summary.value.rank]);

const percentText = computed(() => `${summary.value.percent}%`);

const stats = computed(() => {
  const value = journalStats.value;
  const opened = summary.value.achievements.filter((item) => item.done).length;
  const names = texts.journal.stats;
  return [
    { id: 'sectors', label: names.sectors, value: toRatio(value.sectors) },
    { id: 'cases', label: names.cases, value: toRatio(value.cases) },
    { id: 'experiments', label: names.experiments, value: toRatio(value.experiments) },
    {
      id: 'achievements',
      label: names.achievements,
      value: `${opened}/${summary.value.achievements.length}`,
    },
  ];
});

const achievements = computed(() => summary.value.achievements.map(toAchievementCard));

function toRatio(count: MetricCount): string {
  return `${count.done}/${count.total}`;
}

function toAchievementCard(item: JournalAchievement): {
  id: string;
  title: string;
  description: string;
  state: string;
} {
  const journal = texts.journal;
  if (item.hidden && !item.done) {
    return { id: item.id, ...journal.hiddenAchievement, state: journal.locked };
  }
  const { title, description } = journal.achievements[item.id];
  return { id: item.id, title, description, state: item.done ? journal.opened : journal.locked };
}

const resetStatus = computed(() => (wasReset.value ? texts.journal.resetDone : ''));

function handleReset(): void {
  progress.resetProgress();
  wasReset.value = true;
}
</script>

<style scoped src="./JournalScreen.css" />
