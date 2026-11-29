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

import type { HomePortalBannerProps } from './HomePortalBanner.types.ts';

/** Приглашение в необязательный режим Universe. */
const { universeUrl } = defineProps<HomePortalBannerProps>();

const { t } = useI18n();

const labels = computed(() => ({
  eyebrow: t('home.portal.eyebrow'),
  title: t('home.portal.title'),
  text: t('home.portal.text'),
  cta: t('home.portal.cta'),
}));
</script>

<style scoped src="./HomePortalBanner.css" />
