<template>
  <div v-if="content" class="home">
    <div class="home__intro">
      <HomeHero
        :profile="content.profile"
        :projects-to="paths.projects"
        :resume-to="paths.resume"
      />
      <HomeHighlights :years="experienceYears" :case-count="engineeringCaseCount" />
    </div>
    <HomeSection v-bind="sections.featured">
      <FeaturedCases :cases="featuredCases" :case-to="paths.projects" />
    </HomeSection>
    <HomeSection v-bind="sections.principles">
      <HomePrinciples :principles="content.profile.principles" />
    </HomeSection>
    <HomeSection v-bind="sections.expertise">
      <HomeExpertiseTeaser :competencies="coreCompetencies" />
    </HomeSection>
    <HomeSection v-bind="sections.career">
      <HomeCareerTeaser :experiences="content.experiences" />
    </HomeSection>
    <HomePortalBanner :universe-url="universeUrl" />
  </div>
</template>

<script setup lang="ts">
import {
  FeaturedCases,
  HomeCareerTeaser,
  HomeExpertiseTeaser,
  HomeHero,
  HomeHighlights,
  HomePortalBanner,
  HomePrinciples,
  HomeSection,
} from '~/components';
import { useContentBundle, usePageSeo, useShellNav } from '~/composables';
import {
  countEngineeringCases,
  FEATURED_CASE_IDS,
  getCoreCompetencies,
  getExperienceYears,
  getFeaturedCases,
  Section,
} from '~/model';
import { computed } from 'vue';

const { t } = useI18n();
const { getLocalizedPath } = useShellNav();
const { universeUrl } = useRuntimeConfig().public;
const { data: content } = await useContentBundle();

const paths = computed(() => ({
  projects: getLocalizedPath(Section.PROJECTS),
  resume: getLocalizedPath(Section.RESUME),
  expertise: getLocalizedPath(Section.EXPERTISE),
  experience: getLocalizedPath(Section.EXPERIENCE),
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
const featuredCases = computed(() =>
  getFeaturedCases(content.value?.caseStudies ?? [], FEATURED_CASE_IDS),
);
const engineeringCaseCount = computed(() =>
  countEngineeringCases(content.value?.caseStudies ?? []),
);
const coreCompetencies = computed(() => getCoreCompetencies(content.value?.competencies ?? []));
// Render time travels in the payload: the prerendered count and hydration always agree.
const renderedAt = useState('home-rendered-at', () => new Date().toISOString());

const experienceYears = computed(() =>
  getExperienceYears(content.value?.experiences ?? [], new Date(renderedAt.value)),
);

usePageSeo(
  () => (content.value ? `${content.value.profile.name} — ${content.value.profile.role}` : ''),
  () => content.value?.profile.headline ?? '',
);
</script>

<style scoped>
.home {
  display: grid;
  gap: clamp(var(--dq-space-10), 6vw, var(--dq-space-16));
}

.home__intro {
  display: grid;
  gap: var(--dq-space-4);
}
</style>
