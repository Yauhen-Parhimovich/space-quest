<template>
  <article :class="cardClass" :aria-labelledby="headingId">
    <header class="experience-card__head">
      <div class="experience-card__meta">
        <p class="experience-card__period dq-mono">{{ meta.period }}</p>
        <p class="dq-meta">{{ meta.duration }}</p>
      </div>
      <app-tag :tone="meta.tone">{{ meta.status }}</app-tag>
    </header>

    <div class="experience-card__title">
      <h3 :id="headingId" class="dq-heading-sm">{{ entry.experience.organization }}</h3>
      <p class="experience-card__role">{{ entry.experience.role }}</p>
    </div>
    <p class="experience-card__summary">{{ entry.experience.summary }}</p>

    <div class="experience-card__block">
      <h4 class="dq-eyebrow">{{ labels.contribution }}</h4>
      <ul class="experience-card__list" role="list">
        <li v-for="item in entry.experience.responsibilities" :key="item">{{ item }}</li>
      </ul>
    </div>

    <div v-if="authority" class="experience-card__block experience-card__authority">
      <h4 class="dq-eyebrow">{{ labels.authority }}</h4>
      <ul class="experience-card__list" role="list">
        <li v-for="item in authority" :key="item">{{ item }}</li>
      </ul>
    </div>

    <div v-if="hasCases" class="experience-card__block">
      <h4 class="dq-eyebrow">{{ labels.cases }}</h4>
      <ul class="experience-card__cases" role="list">
        <li v-for="caseItem in entry.cases" :key="caseItem.id" class="experience-card__case">
          <text-link :to="getCaseTo(caseItem)">{{ caseItem.label }}</text-link>
          <span class="dq-meta">{{ caseItem.id }}</span>
        </li>
      </ul>
    </div>
  </article>
</template>

<script setup lang="ts">
import { TextLink } from '~/components/TextLink';
import { formatYearMonth, getCasePath, toCareerDuration } from '~/model';
import { computed, useId } from 'vue';

import { AppTag, Tone } from '@shared/ui';
import type { CaseStudy } from '@modules/content';

import type { ExperienceCardProps } from './ExperienceCard.types.ts';

/** One role of the career timeline: period, contribution, authority and linked evidence. */
const { entry } = defineProps<ExperienceCardProps>();

const { t, locale } = useI18n();
const localePath = useLocalePath();
const headingId = useId();

const labels = computed(() => ({
  contribution: t('experience.card.contribution'),
  authority: t('experience.card.authority'),
  cases: t('experience.card.cases'),
}));
const cardClass = computed(() => [
  'experience-card',
  { 'experience-card--current': entry.isCurrent },
]);
const meta = computed(() => {
  const { start, end } = entry.experience.period;
  const endLabel =
    end === undefined ? t('experience.card.present') : formatYearMonth(end, locale.value);
  return {
    period: `${formatYearMonth(start, locale.value)} — ${endLabel}`,
    duration: getDurationLabel(entry.months),
    status: entry.isCurrent ? t('experience.card.current') : t('experience.card.past'),
    tone: entry.isCurrent ? Tone.ACCENT : Tone.NEUTRAL,
  };
});
const authority = computed(() => entry.experience.authority);
const hasCases = computed(() => entry.cases.length > 0);

/** `3 years 11 months`, leaving out a zero part. */
function getDurationLabel(totalMonths: number): string {
  const { years, months } = toCareerDuration(totalMonths);
  const parts = [];
  if (years > 0) {
    parts.push(t('experience.duration.years', years));
  }
  if (months > 0) {
    parts.push(t('experience.duration.months', months));
  }
  return parts.join(' ');
}

function getCaseTo({ slug }: CaseStudy): string {
  return localePath(getCasePath(slug));
}
</script>

<style scoped src="./ExperienceCard.css" />
