<template>
  <section class="home-hero" aria-labelledby="home-title">
    <div class="home-hero__content">
      <p class="home-hero__location">{{ profile.location }}</p>
      <h1 id="home-title" class="home-hero__title">{{ profile.name }}</h1>
      <p class="home-hero__role">{{ profile.role }}</p>
      <p class="home-hero__focus">{{ labels.focus }}</p>
      <p class="home-hero__headline">{{ profile.headline }}</p>
      <p class="home-hero__ownership">{{ labels.ownership }}</p>
      <div class="home-hero__actions">
        <button-link class="home-hero__action home-hero__action--main" :to="contactTo">
          {{ labels.contact }}
        </button-link>
        <button-link class="home-hero__action" :to="projectsTo" :variant="ButtonVariant.SECONDARY">
          {{ labels.projects }} <span aria-hidden="true">→</span>
        </button-link>
        <button-link class="home-hero__action" :to="resumeTo" :variant="ButtonVariant.SECONDARY">
          {{ labels.resume }} <span aria-hidden="true">→</span>
        </button-link>
      </div>
      <ul class="home-hero__contacts" role="list" :aria-label="labels.contacts">
        <li v-for="contact in contacts" :key="contact.href" class="home-hero__contact">
          <span v-if="contact.tag" class="home-hero__tag dq-meta">{{ contact.tag }}</span>
          <app-link standalone :href="contact.href" :external-label="labels.newTab">
            {{ contact.text }}
          </app-link>
        </li>
      </ul>
    </div>
    <home-highlights class="home-hero__facts" :years="years" :case-count="caseCount" />
    <svg class="home-hero__orbit" viewBox="0 0 500 500" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="home-hero-core" cx="35%" cy="30%">
          <stop offset="0" stop-color="var(--dq-color-accent-soft)" />
          <stop offset="0.35" stop-color="var(--dq-color-accent-strong)" />
          <stop offset="0.65" stop-color="var(--dq-color-surface-raised)" />
          <stop offset="1" stop-color="var(--dq-color-bg-deep)" />
        </radialGradient>
      </defs>
      <circle class="home-hero__ring" cx="250" cy="250" r="183" />
      <circle class="home-hero__ring home-hero__ring--faint" cx="250" cy="250" r="219" />
      <ellipse
        class="home-hero__ring"
        cx="250"
        cy="250"
        rx="236"
        ry="81"
        transform="rotate(-35 250 250)"
      />
      <circle cx="250" cy="250" r="145" fill="url(#home-hero-core)" />
      <path class="home-hero__ring home-hero__ring--faint" d="M112 250H389M250 112V389" />
      <circle class="home-hero__moon" cx="384" cy="142" r="9" />
      <circle class="home-hero__moon" cx="110" cy="336" r="4" />
    </svg>
  </section>
</template>

<script setup lang="ts">
import { ButtonLink } from '~/components/ButtonLink';
import { getContactHref, getContactText } from '~/model';
import { computed } from 'vue';

import { AppLink, ButtonVariant } from '@shared/ui';

import { HomeHighlights } from '../HomeHighlights';
import type { HomeHeroProps } from './HomeHero.types.ts';

/** Первый экран: кто, какой уровень, как связаться; факты — колонкой справа. */
const { profile, years, caseCount, projectsTo, resumeTo, contactTo } = defineProps<HomeHeroProps>();

const { t } = useI18n();

const labels = computed(() => ({
  projects: t('home.actions.projects'),
  resume: t('home.actions.resume'),
  contact: t('home.actions.contact'),
  focus: t('home.roleFocus'),
  ownership: t('home.ownership'),
  contacts: t('home.contacts.label'),
  newTab: t('contact.newTab'),
}));
// Публичные ссылки (kind: link) встают в этот же ряд; метка им не нужна — подпись и есть текст.
const contactTags = computed(() => ({
  email: t('home.contacts.email'),
  telegram: t('home.contacts.telegram'),
  link: '',
}));
const contacts = computed(() =>
  profile.contacts.map((contact) => ({
    href: getContactHref(contact),
    text: getContactText(contact),
    tag: contactTags.value[contact.kind],
  })),
);
</script>

<style scoped src="./HomeHero.css" />
