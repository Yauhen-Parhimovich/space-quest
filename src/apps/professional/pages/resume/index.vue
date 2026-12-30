<template>
  <div class="resume-page">
    <header class="resume-page__head">
      <div class="resume-page__intro">
        <p class="dq-eyebrow">{{ labels.eyebrow }}</p>
        <h1 class="dq-heading-lg">{{ labels.title }}</h1>
        <p class="dq-lead resume-page__lead">{{ labels.lead }}</p>
      </div>
      <div class="resume-page__download">
        <p id="resume-pdf-note" class="dq-body-sm">{{ labels.pdfNote }}</p>
        <div class="resume-page__actions">
          <app-button :href="pdfPath" download aria-describedby="resume-pdf-note">
            {{ labels.download }}
          </app-button>
          <app-button :variant="ButtonVariant.SECONDARY" @click="handlePrint">
            {{ labels.print }}
          </app-button>
        </div>
      </div>
    </header>

    <resume-sheet
      v-if="content"
      :profile="content.profile"
      :experiences="experiences"
      :skills="skills"
      :additional="additional"
    />
  </div>
</template>

<script setup lang="ts">
import { ResumeSheet } from '~/components';
import { useContentBundle, usePageSeo } from '~/composables';
import { getCompetencyLabels, getResumePdfPath, sortExperiences } from '~/model';
import { computed } from 'vue';

import { AppButton, ButtonVariant } from '@shared/ui';
import { CompetencyDepth } from '@modules/content';

const { t, locale } = useI18n();
const { data: content } = await useContentBundle();

const labels = computed(() => ({
  eyebrow: t('resume.eyebrow'),
  title: t('resume.title'),
  lead: t('resume.lead'),
  pdfNote: t('resume.pdfNote'),
  download: t('resume.download'),
  print: t('resume.print'),
}));
const pdfPath = computed(() => getResumePdfPath(locale.value));
const experiences = computed(() => sortExperiences(content.value?.experiences ?? []));
const competencies = computed(() => content.value?.competencies ?? []);
const skills = computed(() =>
  getCompetencyLabels(competencies.value, [CompetencyDepth.CORE, CompetencyDepth.WORKING]),
);
const additional = computed(() =>
  getCompetencyLabels(competencies.value, [CompetencyDepth.ADDITIONAL]),
);

function handlePrint(): void {
  window.print();
}

usePageSeo(
  () => t('nav.resume'),
  () => t('resume.lead'),
);
</script>

<style scoped src="./index.css" />
