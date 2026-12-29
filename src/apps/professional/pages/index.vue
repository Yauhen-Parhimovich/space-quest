<template>
  <div v-if="content" class="home">
    <home-hero
      :profile="content.profile"
      :years="experienceYears"
      :case-count="engineeringCaseCount"
      :projects-to="paths.projects"
      :resume-to="paths.resume"
      :contact-to="paths.contact"
    />
    <home-section v-bind="sections.featured">
      <featured-cases :cases="featuredItems" />
    </home-section>
    <home-section v-bind="sections.principles">
      <home-principles :principles="content.profile.principles" />
    </home-section>
    <home-section v-bind="sections.expertise">
      <home-expertise-teaser :competencies="coreCompetencies" />
    </home-section>
    <home-section v-bind="sections.career">
      <home-career-teaser :experiences="content.experiences" />
    </home-section>
    <home-portal-banner v-if="spaceEnabled" :space-url="spaceUrl" />
  </div>
</template>

<script setup lang="ts">
import {
  FeaturedCases,
  HomeCareerTeaser,
  HomeExpertiseTeaser,
  HomeHero,
  HomePortalBanner,
  HomePrinciples,
  HomeSection,
} from '~/components';
import { useContentBundle, useJsonLd, usePageSeo, useShellNav } from '~/composables';
import {
  buildProfilePageJsonLd,
  FEATURED_CASE_IDS,
  getCoreCompetencies,
  getExperienceYears,
  getFeaturedCases,
  getSectionPath,
  Section,
} from '~/model';
import { computed } from 'vue';

import { CaseKind, getCasesByKind } from '@modules/content';

const { t } = useI18n();
const { getLocalizedPath } = useShellNav();
const { spaceUrl, spaceEnabled } = useRuntimeConfig().public;
const { data: content } = await useContentBundle();

const paths = computed(() => ({
  projects: getLocalizedPath(Section.PROJECTS),
  resume: getLocalizedPath(Section.RESUME),
  expertise: getLocalizedPath(Section.EXPERTISE),
  experience: getLocalizedPath(Section.EXPERIENCE),
  contact: getLocalizedPath(Section.CONTACT),
}));

const sections = computed(() => ({
  featured: {
    headingId: 'home-featured-title',
    eyebrow: t('home.featured.eyebrow'),
    title: t('home.featured.title'),
    moreTo: paths.value.projects,
    moreLabel: t('home.featured.more'),
  },
  principles: {
    headingId: 'home-principles-title',
    eyebrow: t('home.principles.eyebrow'),
    title: t('home.principles.title'),
    moreTo: paths.value.expertise,
    moreLabel: t('home.principles.more'),
  },
  expertise: {
    headingId: 'home-expertise-title',
    eyebrow: t('home.expertise.eyebrow'),
    title: t('home.expertise.title'),
    lead: t('home.expertise.lead'),
    moreTo: paths.value.expertise,
    moreLabel: t('home.expertise.more'),
  },
  career: {
    headingId: 'home-career-title',
    eyebrow: t('home.career.eyebrow'),
    title: t('home.career.title'),
    moreTo: paths.value.experience,
    moreLabel: t('home.career.more'),
  },
}));
const featuredItems = computed(() =>
  getFeaturedCases(content.value?.caseStudies ?? [], FEATURED_CASE_IDS),
);
// «Инженерные кейсы» — те же, что под фильтром каталога; независимые проекты не считаются.
const engineeringCaseCount = computed(
  () => getCasesByKind(content.value?.caseStudies ?? [], CaseKind.ENGINEERING).length,
);
const coreCompetencies = computed(() => getCoreCompetencies(content.value?.competencies ?? []));
// Время рендера едет в payload: предрендеренный счёт и гидрация всегда совпадают.
const renderedAt = useState('home-rendered-at', () => new Date().toISOString());

const experienceYears = computed(() =>
  getExperienceYears(content.value?.experiences ?? [], new Date(renderedAt.value)),
);

usePageSeo(
  () => (content.value ? `${content.value.profile.name} — ${content.value.profile.role}` : ''),
  () => content.value?.profile.headline ?? '',
);
useJsonLd(getSectionPath(Section.HOME), (page) =>
  content.value ? buildProfilePageJsonLd(content.value.profile, page) : undefined,
);
</script>

<style scoped src="./index.css" />
