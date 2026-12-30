<template>
  <article class="resume-sheet" aria-labelledby="resume-sheet-name">
    <header class="resume-sheet__head">
      <h2 id="resume-sheet-name" class="resume-sheet__name">{{ profile.name }}</h2>
      <p class="resume-sheet__role">{{ profile.role }}</p>
      <p class="dq-body-sm">{{ profile.location }}</p>
      <ul class="resume-sheet__contacts" role="list" :aria-label="labels.contacts">
        <li v-for="contact in contacts" :key="contact.href">
          <a class="resume-sheet__link" :href="contact.href">{{ contact.text }}</a>
        </li>
      </ul>
    </header>

    <section class="resume-sheet__section" aria-labelledby="resume-sheet-profile">
      <h3 id="resume-sheet-profile" class="resume-sheet__title">{{ labels.profile }}</h3>
      <p>{{ profile.summary }}</p>
    </section>

    <section class="resume-sheet__section" aria-labelledby="resume-sheet-skills">
      <h3 id="resume-sheet-skills" class="resume-sheet__title">{{ labels.skills }}</h3>
      <p>{{ skillLine }}</p>
      <p class="dq-body-sm">
        <span class="resume-sheet__term">{{ labels.additional }}:</span> {{ additionalLine }}
      </p>
    </section>

    <section class="resume-sheet__section" aria-labelledby="resume-sheet-experience">
      <h3 id="resume-sheet-experience" class="resume-sheet__title">{{ labels.experience }}</h3>
      <div v-for="row in rows" :key="row.id" class="resume-sheet__role-block">
        <h4 class="resume-sheet__org">
          {{ row.organization }} <span class="resume-sheet__muted">· {{ row.role }}</span>
        </h4>
        <p class="resume-sheet__period dq-mono">{{ row.period }}</p>
        <p>{{ row.summary }}</p>
        <ul class="resume-sheet__list">
          <li v-for="item in row.responsibilities" :key="item">{{ item }}</li>
        </ul>
      </div>
    </section>

    <section class="resume-sheet__section" aria-labelledby="resume-sheet-education">
      <h3 id="resume-sheet-education" class="resume-sheet__title">{{ labels.education }}</h3>
      <p>{{ profile.education }}</p>
      <p>{{ profile.languages }}</p>
    </section>
  </article>
</template>

<script setup lang="ts">
import { formatYearMonth, getContactHref, getContactPrintText } from '~/model';
import { computed } from 'vue';

import type { Experience } from '@modules/content';

import type { ResumeSheetProps } from './ResumeSheet.types.ts';

/** Резюме как документ: читается на экране, вёрстка рассчитана на печать. */
const { profile, experiences, skills, additional } = defineProps<ResumeSheetProps>();

const { t, locale } = useI18n();

const labels = computed(() => ({
  contacts: t('resume.sheet.contacts'),
  profile: t('resume.sheet.profile'),
  skills: t('resume.sheet.skills'),
  additional: t('resume.sheet.additional'),
  experience: t('resume.sheet.experience'),
  education: t('resume.sheet.education'),
}));

const contacts = computed(() =>
  profile.contacts.map((contact) => ({
    text: getContactPrintText(contact),
    href: getContactHref(contact),
  })),
);
const skillLine = computed(() => skills.join(', '));
const additionalLine = computed(() => additional.join(', '));
const rows = computed(() =>
  experiences.map((experience) => ({
    id: experience.id,
    organization: experience.organization,
    role: experience.role,
    period: getPeriod(experience),
    summary: experience.summary,
    responsibilities: experience.responsibilities,
  })),
);

function getPeriod({ period }: Experience): string {
  const end =
    period.end === undefined
      ? t('resume.sheet.present')
      : formatYearMonth(period.end, locale.value);
  return `${formatYearMonth(period.start, locale.value)} — ${end}`;
}
</script>

<style scoped src="./ResumeSheet.css" />
