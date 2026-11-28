<template>
  <div v-if="content" class="home">
    <div class="home__intro">
      <HomeHero
        :profile="content.profile"
        :projects-to="getLocalizedPath(Section.PROJECTS)"
        :resume-to="getLocalizedPath(Section.RESUME)"
      />
      <HomeHighlights :years="experienceYears" :case-count="engineeringCaseCount" />
    </div>
    <HomeSection
      heading-id="home-featured-title"
      :eyebrow="t('home.featured.eyebrow')"
      :title="t('home.featured.title')"
      :more-to="getLocalizedPath(Section.PROJECTS)"
      :more-label="t('home.featured.more')"
    >
      <HomeFeaturedCases :cases="featuredCases" :case-to="getLocalizedPath(Section.PROJECTS)" />
    </HomeSection>
    <HomeSection
      heading-id="home-principles-title"
      :eyebrow="t('home.principles.eyebrow')"
      :title="t('home.principles.title')"
      :more-to="getLocalizedPath(Section.EXPERTISE)"
      :more-label="t('home.principles.more')"
    >
      <HomePrinciples :principles="content.profile.principles" />
    </HomeSection>
    <HomeSection
      heading-id="home-expertise-title"
      :eyebrow="t('home.expertise.eyebrow')"
      :title="t('home.expertise.title')"
      :lead="t('home.expertise.lead')"
      :more-to="getLocalizedPath(Section.EXPERTISE)"
      :more-label="t('home.expertise.more')"
    >
      <HomeExpertiseTeaser :competencies="coreCompetencies" />
    </HomeSection>
    <HomeSection
      heading-id="home-career-title"
      :eyebrow="t('home.career.eyebrow')"
      :title="t('home.career.title')"
      :more-to="getLocalizedPath(Section.EXPERIENCE)"
      :more-label="t('home.career.more')"
    >
      <HomeCareerTeaser :experiences="content.experiences" />
    </HomeSection>
    <HomePortalBanner :universe-url="universeUrl" />
  </div>
</template>

<script setup lang="ts">
import {
  HomeCareerTeaser,
  HomeExpertiseTeaser,
  HomeFeaturedCases,
  HomeHero,
  HomeHighlights,
  HomePortalBanner,
  HomePrinciples,
  HomeSection,
} from '~/components';
import { useContentBundle, usePageSeo, useShellNav } from '~/composables';
import {
  countEngineeringCases,
  getCoreCompetencies,
  getExperienceYears,
  getFeaturedCases,
  HOME_FEATURED_CASE_IDS,
  Section,
} from '~/model';
import { computed } from 'vue';

const { t } = useI18n();
const { getLocalizedPath } = useShellNav();
const { universeUrl } = useRuntimeConfig().public;
const { data: content } = await useContentBundle();

const featuredCases = computed(() =>
  getFeaturedCases(content.value?.caseStudies ?? [], HOME_FEATURED_CASE_IDS),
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
