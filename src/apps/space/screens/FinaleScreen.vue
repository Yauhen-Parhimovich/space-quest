<template>
  <div class="finale-screen">
    <screen-header class="finale-screen__heading" v-bind="header" />
    <section class="finale-screen__panel finale-screen__summary" aria-labelledby="finale-stats">
      <p class="finale-screen__code dq-mono">{{ labels.rankLabel }}</p>
      <p :class="rankClasses">{{ rankText }}</p>
      <h2 id="finale-stats" class="finale-screen__code dq-mono">{{ labels.statsTitle }}</h2>
      <dl class="finale-screen__stats">
        <div v-for="stat in stats" :key="stat.id" class="finale-screen__stat">
          <dt>{{ stat.label }}</dt>
          <dd class="dq-mono">{{ stat.value }}</dd>
        </div>
      </dl>
      <p class="finale-screen__note">{{ labels.timeNote }}</p>
      <p class="finale-screen__note">{{ labels.rankNote }}</p>
    </section>
    <section class="finale-screen__panel finale-screen__skills" aria-labelledby="finale-skills">
      <h2 id="finale-skills" class="finale-screen__code dq-mono">{{ labels.skillsTitle }}</h2>
      <p class="finale-screen__note">{{ labels.skillsLead }}</p>
      <ul class="finale-screen__grid">
        <li v-for="skill in skills" :key="skill.id">
          <a v-if="skill.href" class="finale-screen__skill" :href="skill.href">
            <span class="finale-screen__skill-name">{{ skill.label }}</span>
            <span class="dq-mono">{{ skill.state }} <span aria-hidden="true">↗</span></span>
          </a>
          <div v-else class="finale-screen__skill finale-screen__skill--locked">
            <span class="finale-screen__skill-name">{{ skill.label }}</span>
            <span class="dq-mono">{{ skill.state }}</span>
          </div>
        </li>
      </ul>
    </section>
    <nav class="finale-screen__panel finale-screen__actions" :aria-label="labels.navLabel">
      <router-link v-if="isPartial" v-slot="{ href, navigate }" custom to="/">
        <app-button :href="href" @click="navigate">{{ labels.explore }}</app-button>
      </router-link>
      <app-button v-for="link in links" :key="link.id" :href="link.href" :variant="link.variant">
        {{ link.label }}
      </app-button>
      <app-button :href="professionalHref" :variant="ButtonVariant.QUIET">
        {{ labels.professional }} <span aria-hidden="true">↗</span>
      </app-button>
      <router-link v-slot="{ href, navigate }" custom to="/journal">
        <app-button :href="href" :variant="ButtonVariant.QUIET" @click="navigate">
          <span aria-hidden="true">←</span> {{ labels.journal }}
        </app-button>
      </router-link>
    </nav>
    <scene-backdrop class="finale-screen__scene" :painted="painted" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppButton, ButtonVariant } from '@shared/ui';
import { ProfessionalSection } from '@modules/content';
import { VistaBackdrop } from '@modules/space-assets';

import { SceneBackdrop, ScreenHeader } from '../components';
import { useJournalStats, useSpaceContext, useSpaceNav } from '../composables';
import { buildFinaleSkills, formatSpentTime, getSpentMinutes } from '../finale';
import { buildJournalSummary, ExplorerRank, JournalMetric } from '../journal';
import { buildProfessionalUrl, getPluralForm, getSectionPath } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import { useRenderSettings } from '../scene';
import type { FinaleSkill } from '../finale';

/**
 * Итог исследования (макет 10.D5): счётчики, время в Space, ранг и навыки, которые показали
 * миссии, — каждый ведёт в раздел компетенций Professional. До 100% это «Итог на сейчас»:
 * неоткрытые навыки приглушены, а главное действие — продолжить; после — резюме.
 */
const { content, locale, professionalUrl, texts } = useSpaceContext();
const { professionalHref } = useSpaceNav();
const progress = useProgressStore();
const journalStats = useJournalStats();
const settings = useRenderSettings();

const summary = computed(() => buildJournalSummary(journalStats.value));

const isPartial = computed(() => summary.value.rank !== ExplorerRank.FIFTH);

const header = computed(() => (isPartial.value ? texts.finale.partial : texts.finale.complete));

const labels = computed(() => ({
  ...texts.finale,
  rankLabel: texts.journal.rankLabel,
  rankNote: texts.journal.note,
  professional: texts.professional,
}));

const rankText = computed(
  () => `${texts.journal.ranks[summary.value.rank]} · ${summary.value.percent}%`,
);

const rankClasses = computed(() => [
  'finale-screen__rank',
  { 'finale-screen__rank--complete': !isPartial.value },
]);

const spentTime = computed(() =>
  formatSpentTime(locale, getSpentMinutes(progress.events), texts.finale.lessThanMinute),
);

const stats = computed(() => {
  const names = texts.finale.stats;
  return [
    { id: 'sectors', label: names.sectors, value: getRatio(JournalMetric.SECTORS) },
    { id: 'cases', label: names.cases, value: getRatio(JournalMetric.CASES) },
    { id: 'experiments', label: names.experiments, value: getRatio(JournalMetric.EXPERIMENTS) },
    { id: 'echo', label: names.echo, value: getRatio(JournalMetric.ECHO) },
    { id: 'time', label: names.time, value: spentTime.value },
  ];
});

function getRatio(metric: JournalMetric): string {
  const { done, total } = journalStats.value[metric];
  return `${done} / ${total}`;
}

const skills = computed(() =>
  buildFinaleSkills(content, (id) =>
    progress.checkRecorded(ProgressEventType.CASE_INSPECTED, id),
  ).map(toSkillCard),
);

function toSkillCard(skill: FinaleSkill): {
  id: string;
  label: string;
  state: string;
  href: string | undefined;
} {
  const { id, label, done } = skill;
  if (done === 0) {
    return { id, label, state: texts.finale.skillLocked, href: undefined };
  }
  return {
    id,
    label,
    state: `${done} ${getPluralForm(locale, done, texts.finale.missionCount)}`,
    href: `${getSectionUrl(ProfessionalSection.EXPERTISE)}#${id}`,
  };
}

function getSectionUrl(section: ProfessionalSection): string {
  return buildProfessionalUrl(professionalUrl, locale, getSectionPath(section));
}

const links = computed(() => [
  {
    id: 'resume',
    label: texts.finale.resume,
    href: getSectionUrl(ProfessionalSection.RESUME),
    variant: isPartial.value ? ButtonVariant.SECONDARY : ButtonVariant.PRIMARY,
  },
  {
    id: 'contact',
    label: texts.finale.contact,
    href: getSectionUrl(ProfessionalSection.CONTACT),
    variant: ButtonVariant.SECONDARY,
  },
]);

const painted = computed(() => ({
  backdrop: VistaBackdrop.PLANET,
  quality: settings.value.quality,
  blurred: true,
}));
</script>

<style scoped src="./FinaleScreen.css" />
