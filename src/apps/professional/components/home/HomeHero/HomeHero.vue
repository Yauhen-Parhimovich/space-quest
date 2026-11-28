<template>
  <section class="home-hero" aria-labelledby="home-title">
    <div class="home-hero__content">
      <p class="dq-eyebrow">{{ profile.name }} / {{ profile.role }}</p>
      <h1 id="home-title" class="home-hero__title dq-heading-md">{{ profile.headline }}</h1>
      <p class="home-hero__summary dq-lead">{{ profile.summary }}</p>
      <div class="home-hero__actions">
        <button-link :to="projectsTo">
          {{ labels.projects }} <span aria-hidden="true">↗</span>
        </button-link>
        <button-link :to="resumeTo" :variant="ButtonVariant.SECONDARY">
          {{ labels.resume }} <span aria-hidden="true">↗</span>
        </button-link>
      </div>
      <p class="home-hero__stack dq-mono">{{ labels.stack }}</p>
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
import type { Profile } from '@modules/content';

/** First screen: who I am, the positioning headline and the two primary actions. */
const { profile, projectsTo, resumeTo } = defineProps<{
  profile: Profile;
  projectsTo: string;
  resumeTo: string;
}>();

const { t } = useI18n();

const labels = computed(() => ({
  projects: t('home.actions.projects'),
  resume: t('home.actions.resume'),
  stack: t('home.stack'),
}));
</script>

<style scoped>
.home-hero {
  position: relative;
  display: grid;
  min-height: 520px;
  padding: clamp(var(--dq-space-6), 5vw, var(--dq-space-16));
  overflow: hidden;
  background: linear-gradient(
    135deg,
    var(--dq-color-surface-elevated),
    var(--dq-color-surface-base)
  );
  border: 1px solid var(--dq-color-line-base);
  border-radius: var(--dq-radius-2xl);
  box-shadow: var(--dq-shadow-lg);
}

.home-hero__content {
  position: relative;
  z-index: var(--dq-z-raised);
  display: grid;
  gap: var(--dq-space-5);
  align-content: center;
  max-width: min(780px, 62%);
}

.home-hero__summary {
  max-width: 640px;
  color: var(--dq-color-text-muted);
}

.home-hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dq-space-3);
}

.home-hero__stack {
  margin-top: var(--dq-space-4);
  color: var(--dq-color-text-faint);
  text-transform: uppercase;
  letter-spacing: var(--dq-font-tracking-widest);
}

.home-hero__orbit {
  position: absolute;
  top: 50%;
  right: -60px;
  width: min(500px, 42%);
  translate: 0 -50%;
}

.home-hero__ring {
  fill: none;
  stroke: var(--dq-color-accent-base);
  stroke-opacity: 0.5;
}

.home-hero__ring--faint {
  stroke-opacity: 0.18;
}

.home-hero__moon {
  fill: var(--dq-color-accent-soft);
}

@media (width <= 1180px) {
  .home-hero__content {
    max-width: 780px;
  }

  .home-hero__orbit {
    right: -160px;
    width: 460px;
    opacity: 0.35;
  }
}

@media (width <= 780px) {
  .home-hero {
    min-height: 0;
  }

  .home-hero__title {
    font-size: var(--dq-font-size-3xl);
    hyphens: auto;
  }
}
</style>
