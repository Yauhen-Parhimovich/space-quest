<template>
  <section class="home-portal" aria-labelledby="home-portal-title">
    <div class="home-portal__content">
      <p class="dq-eyebrow">{{ labels.eyebrow }}</p>
      <h2 id="home-portal-title" class="dq-heading-md">{{ labels.title }}</h2>
      <p class="home-portal__text dq-lead">{{ labels.text }}</p>
      <div>
        <app-button :href="universeUrl">
          <span aria-hidden="true">✦</span> {{ labels.cta }}
        </app-button>
      </div>
    </div>
    <div class="home-portal__orb" aria-hidden="true" />
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppButton } from '@shared/ui';

/** Invitation to the optional Universe mode. */
const { universeUrl } = defineProps<{ universeUrl: string }>();

const { t } = useI18n();

const labels = computed(() => ({
  eyebrow: t('home.portal.eyebrow'),
  title: t('home.portal.title'),
  text: t('home.portal.text'),
  cta: t('home.portal.cta'),
}));
</script>

<style scoped>
.home-portal {
  position: relative;
  display: grid;
  padding: clamp(var(--dq-space-6), 5vw, var(--dq-space-12));
  overflow: hidden;
  background: var(--dq-color-surface-card);
  border: 1px solid var(--dq-color-line-base);
  border-radius: var(--dq-radius-2xl);
}

.home-portal__content {
  position: relative;
  z-index: var(--dq-z-raised);
  display: grid;
  gap: var(--dq-space-4);
  max-width: 620px;
}

.home-portal__text {
  color: var(--dq-color-text-muted);
}

.home-portal__orb {
  position: absolute;
  top: 50%;
  right: -80px;
  width: 360px;
  aspect-ratio: 1;
  background: radial-gradient(
    circle at 35% 30%,
    var(--dq-color-accent-soft),
    var(--dq-color-accent-strong) 35%,
    var(--dq-color-surface-raised) 65%,
    transparent 72%
  );
  border-radius: var(--dq-radius-circle);
  opacity: 0.45;
  translate: 0 -50%;
}

@media (width <= 780px) {
  .home-portal__orb {
    right: -200px;
    opacity: 0.2;
  }
}
</style>
