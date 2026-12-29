<template>
  <div class="about-page">
    <header class="about-page__head">
      <div class="about-page__intro">
        <p class="dq-eyebrow">{{ labels.eyebrow }}</p>
        <h1 class="dq-heading-lg">
          {{ labels.title }}
          <span class="about-page__accent">{{ labels.titleAccent }}</span>
        </h1>
        <p class="dq-lead about-page__lead">{{ labels.lead }}</p>
      </div>
      <div class="about-page__actions">
        <button-link :to="paths.contact">{{ labels.contact }}</button-link>
        <button-link :to="paths.resume" :variant="ButtonVariant.SECONDARY">
          {{ labels.resume }}
        </button-link>
      </div>
    </header>

    <app-card tag="section" aria-labelledby="about-profile-name">
      <div class="about-page__profile">
        <div class="about-page__bio">
          <p class="dq-eyebrow">{{ labels.profileEyebrow }}</p>
          <h2 id="about-profile-name" class="dq-heading-md">{{ profile.name }}</h2>
          <p class="about-page__role">{{ profile.role }}</p>
          <p>{{ profile.summary }}</p>
          <p class="dq-body-sm about-page__muted">{{ profile.location }}</p>
        </div>
        <dl class="about-page__facts" :aria-label="labels.facts">
          <div v-for="fact in facts" :key="fact.term" class="about-page__fact">
            <dt class="dq-meta">{{ fact.term }}</dt>
            <dd class="about-page__fact-value">{{ fact.value }}</dd>
          </div>
        </dl>
      </div>
    </app-card>

    <section class="about-page__section" :aria-labelledby="sections.principles.headingId">
      <app-section-header v-bind="sections.principles" />
      <ol class="about-page__principles" role="list">
        <li v-for="principle in principles" :key="principle.text" class="about-page__principle">
          <span class="about-page__index dq-mono" aria-hidden="true">{{ principle.index }}</span>
          <span>{{ principle.text }}</span>
        </li>
      </ol>
    </section>

    <section class="about-page__section" :aria-labelledby="sections.collaboration.headingId">
      <app-section-header v-bind="sections.collaboration" />
      <ul class="about-page__list" role="list">
        <li v-for="item in collaboration" :key="item">{{ item }}</li>
      </ul>
    </section>

    <div class="about-page__columns">
      <section class="about-page__section" :aria-labelledby="sections.beyond.headingId">
        <app-section-header v-bind="sections.beyond" :level="2" />
        <ul class="about-page__tags" role="list">
          <li v-for="skill in skills.additional.items" :key="skill">
            <app-tag :tone="skills.additional.tone">{{ skill }}</app-tag>
          </li>
        </ul>
      </section>

      <section class="about-page__section" :aria-labelledby="sections.growth.headingId">
        <app-section-header v-bind="sections.growth" :level="2" />
        <ul class="about-page__tags" role="list">
          <li v-for="skill in skills.growth.items" :key="skill">
            <app-tag :tone="skills.growth.tone">{{ skill }}</app-tag>
          </li>
        </ul>
        <text-link standalone :to="paths.expertise">{{ labels.map }}</text-link>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ButtonLink, TextLink } from '~/components';
import { useContentBundle, useJsonLd, usePageSeo } from '~/composables';
import {
  buildProfilePageJsonLd,
  COMPETENCY_DEPTH_TONE,
  getCompetencyLabels,
  getSectionPath,
  Section,
  toOrdinal,
} from '~/model';
import { computed } from 'vue';

import { AppCard, AppSectionHeader, AppTag, ButtonVariant } from '@shared/ui';
import { CompetencyDepth } from '@modules/content';

const factCount = 3;
const collaborationCount = 3;

const { t } = useI18n();
const localePath = useLocalePath();
const { data: content } = await useContentBundle();

const labels = computed(() => ({
  eyebrow: t('about.eyebrow'),
  title: t('about.title'),
  titleAccent: t('about.titleAccent'),
  lead: t('about.lead'),
  contact: t('about.contact'),
  resume: t('about.resume'),
  profileEyebrow: t('about.profile.eyebrow'),
  facts: t('about.profile.facts'),
  map: t('about.growth.map'),
}));
const paths = computed(() => ({
  contact: localePath(getSectionPath(Section.CONTACT)),
  resume: localePath(getSectionPath(Section.RESUME)),
  expertise: localePath(getSectionPath(Section.EXPERTISE)),
}));
const profile = computed(() => ({
  name: content.value?.profile.name ?? '',
  role: content.value?.profile.role ?? '',
  summary: content.value?.profile.summary ?? '',
  location: content.value?.profile.location ?? '',
}));
const facts = computed(() =>
  Array.from({ length: factCount }, (_, index) => ({
    term: t(`about.facts.${index}.term`),
    value: t(`about.facts.${index}.value`),
  })),
);
const principles = computed(() =>
  (content.value?.profile.principles ?? []).map((text, index) => ({
    text,
    index: toOrdinal(index),
  })),
);
const collaboration = computed(() =>
  Array.from({ length: collaborationCount }, (_, index) => t(`about.collaboration.items.${index}`)),
);
const skills = computed(() => {
  const competencies = content.value?.competencies ?? [];
  return {
    additional: {
      tone: COMPETENCY_DEPTH_TONE[CompetencyDepth.ADDITIONAL],
      items: getCompetencyLabels(competencies, [CompetencyDepth.ADDITIONAL]),
    },
    growth: {
      tone: COMPETENCY_DEPTH_TONE[CompetencyDepth.GROWTH],
      items: getCompetencyLabels(competencies, [CompetencyDepth.GROWTH]),
    },
  };
});
const sections = computed(() => ({
  principles: {
    headingId: 'about-principles-title',
    eyebrow: t('about.principles.eyebrow'),
    title: t('about.principles.title'),
  },
  collaboration: {
    headingId: 'about-collaboration-title',
    eyebrow: t('about.collaboration.eyebrow'),
    title: t('about.collaboration.title'),
  },
  beyond: {
    headingId: 'about-beyond-title',
    eyebrow: t('about.beyond.eyebrow'),
    title: t('about.beyond.title'),
    lead: t('about.beyond.lead'),
  },
  growth: {
    headingId: 'about-growth-title',
    eyebrow: t('about.growth.eyebrow'),
    title: t('about.growth.title'),
    lead: t('about.growth.lead'),
  },
}));

usePageSeo(
  () => t('nav.about'),
  () => t('about.lead'),
);
useJsonLd(getSectionPath(Section.ABOUT), (page) =>
  content.value ? buildProfilePageJsonLd(content.value.profile, page) : undefined,
);
</script>

<style scoped src="./index.css" />
