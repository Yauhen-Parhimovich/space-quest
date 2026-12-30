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

    <div class="about-page__sections">
      <app-card tag="section" class="about-page__what" :aria-labelledby="sections.what.headingId">
        <div class="about-page__section">
          <app-section-header v-bind="sections.what" />
          <p class="about-page__role">{{ profile.name }} · {{ profile.role }}</p>
          <p class="about-page__summary">{{ profile.summary }}</p>
          <text-link standalone :to="paths.expertise">{{ labels.map }}</text-link>
        </div>
      </app-card>

      <app-card tag="section" :aria-labelledby="sections.how.headingId">
        <div class="about-page__section">
          <app-section-header v-bind="sections.how" />
          <ul class="about-page__list" role="list">
            <li v-for="item in howItems" :key="item">{{ item }}</li>
          </ul>
        </div>
      </app-card>

      <app-card tag="section" :aria-labelledby="sections.role.headingId">
        <div class="about-page__section">
          <app-section-header v-bind="sections.role" />
          <ul class="about-page__list" role="list">
            <li v-for="item in roleItems" :key="item">{{ item }}</li>
          </ul>
          <p class="dq-body-sm about-page__muted">{{ profile.location }}</p>
        </div>
      </app-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ButtonLink, TextLink } from '~/components';
import { useContentBundle, useJsonLd, usePageSeo } from '~/composables';
import { buildProfilePageJsonLd, getSectionPath, Section } from '~/model';
import { computed } from 'vue';

import { AppCard, AppSectionHeader, ButtonVariant } from '@shared/ui';

const itemCount = 3;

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
  map: t('about.what.map'),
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
const howItems = computed(() => getItems('how'));
const roleItems = computed(() => getItems('role'));
const sections = computed(() => ({
  what: {
    headingId: 'about-what-title',
    eyebrow: t('about.what.eyebrow'),
    title: t('about.what.title'),
  },
  how: {
    headingId: 'about-how-title',
    eyebrow: t('about.how.eyebrow'),
    title: t('about.how.title'),
  },
  role: {
    headingId: 'about-role-title',
    eyebrow: t('about.role.eyebrow'),
    title: t('about.role.title'),
  },
}));

function getItems(section: 'how' | 'role'): string[] {
  return Array.from({ length: itemCount }, (_, index) => t(`about.${section}.items.${index}`));
}

usePageSeo(
  () => t('nav.about'),
  () => t('about.lead'),
);
useJsonLd(getSectionPath(Section.ABOUT), (page) =>
  content.value ? buildProfilePageJsonLd(content.value.profile, page) : undefined,
);
</script>

<style scoped src="./index.css" />
