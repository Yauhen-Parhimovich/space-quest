<template>
  <div class="experience-page">
    <header class="experience-page__head">
      <div class="experience-page__intro">
        <p class="dq-eyebrow">{{ labels.eyebrow }}</p>
        <h1 class="dq-heading-lg">
          {{ labels.title }}
          <span class="experience-page__accent">{{ labels.titleAccent }}</span>
        </h1>
        <p class="dq-lead experience-page__lead">{{ labels.lead }}</p>
      </div>
      <button-link :to="paths.resume" :variant="ButtonVariant.SECONDARY">
        {{ labels.resume }}
      </button-link>
    </header>

    <section class="experience-page__section" :aria-labelledby="sections.timeline.headingId">
      <app-section-header v-bind="sections.timeline" />
      <experience-timeline :entries="entries" />
      <p class="experience-page__note dq-body-sm">{{ labels.note }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ButtonLink, ExperienceTimeline } from '~/components';
import { useContentBundle, usePageSeo } from '~/composables';
import { buildCareerEntries, getSectionPath, Section } from '~/model';
import { computed } from 'vue';

import { AppSectionHeader, ButtonVariant } from '@shared/ui';

const { t } = useI18n();
const localePath = useLocalePath();
const { data: content } = await useContentBundle();

// The build date drives the length of the current role; shared with the client so hydration matches.
const renderedAt = useState('experience-rendered-at', () => new Date().toISOString());

const entries = computed(() =>
  content.value ? buildCareerEntries(content.value, new Date(renderedAt.value)) : [],
);

const labels = computed(() => ({
  eyebrow: t('experience.eyebrow'),
  title: t('experience.title'),
  titleAccent: t('experience.titleAccent'),
  lead: t('experience.lead'),
  resume: t('experience.resume'),
  note: t('experience.note'),
}));
const paths = computed(() => ({ resume: localePath(getSectionPath(Section.RESUME)) }));
const sections = computed(() => ({
  timeline: {
    headingId: 'experience-timeline-title',
    eyebrow: t('experience.timeline.eyebrow'),
    title: t('experience.timeline.title'),
  },
}));

usePageSeo(
  () => t('nav.experience'),
  () => t('experience.lead'),
);
</script>

<style scoped src="./index.css" />
