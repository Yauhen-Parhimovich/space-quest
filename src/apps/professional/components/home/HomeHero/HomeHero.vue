<template>
  <section class="home-hero" aria-labelledby="home-title">
    <div class="home-hero__content">
      <h1 id="home-title" class="home-hero__title dq-heading-md">{{ profile.name }}</h1>
      <p class="home-hero__role dq-mono">{{ labels.role }}</p>
      <p class="home-hero__headline dq-lead">{{ profile.headline }}</p>
      <p class="home-hero__summary">{{ profile.summary }}</p>
      <div class="home-hero__actions">
        <button-link :to="projectsTo">
          {{ labels.projects }} <span aria-hidden="true">↗</span>
        </button-link>
        <button-link :to="resumeTo" :variant="ButtonVariant.SECONDARY">
          {{ labels.resume }} <span aria-hidden="true">↗</span>
        </button-link>
        <button-link :to="contactTo" :variant="ButtonVariant.SECONDARY">
          {{ labels.contact }} <span aria-hidden="true">↗</span>
        </button-link>
      </div>
    </div>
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
import { computed } from 'vue';

import { ButtonVariant } from '@shared/ui';

import type { HomeHeroProps } from './HomeHero.types.ts';

/** Первый экран: имя, роль с уровнем, позиционирование и три основных действия. */
const { profile, projectsTo, resumeTo, contactTo } = defineProps<HomeHeroProps>();

const { t } = useI18n();

const labels = computed(() => ({
  projects: t('home.actions.projects'),
  resume: t('home.actions.resume'),
  contact: t('home.actions.contact'),
  role: t('home.roleLine', { role: profile.role }),
}));
</script>

<style scoped src="./HomeHero.css" />
