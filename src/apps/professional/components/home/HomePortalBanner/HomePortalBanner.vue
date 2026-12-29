<template>
  <section class="home-portal" aria-labelledby="home-portal-title">
    <div class="home-portal__content">
      <p class="dq-eyebrow">{{ labels.eyebrow }}</p>
      <h2 id="home-portal-title" class="dq-heading-md">{{ labels.title }}</h2>
      <p class="home-portal__text dq-lead">{{ labels.text }}</p>
      <div>
        <app-button :href="spaceUrl">
          <span aria-hidden="true">✦</span> {{ labels.cta }}
        </app-button>
      </div>
      <p class="home-portal__facts">{{ labels.facts }}</p>
    </div>
    <div class="home-portal__orb" aria-hidden="true" />
  </section>
</template>

<script setup lang="ts">
import { SPACE_WEIGHT } from '~/model';
import { computed } from 'vue';

import { AppButton } from '@shared/ui';
import { SPACE_TOUR_MINUTES } from '@modules/content';

import type { HomePortalBannerProps } from './HomePortalBanner.types.ts';

/** Приглашение в необязательный режим Space. */
const { spaceUrl } = defineProps<HomePortalBannerProps>();

const { t, locale } = useI18n();

const labels = computed(() => ({
  eyebrow: t('home.portal.eyebrow'),
  title: t('home.portal.title'),
  text: t('home.portal.text'),
  cta: t('home.portal.cta'),
  facts: t('home.portal.facts', {
    minutes: SPACE_TOUR_MINUTES,
    open: formatMegabytes(SPACE_WEIGHT.openMb),
    total: formatMegabytes(SPACE_WEIGHT.totalMb),
  }),
}));

function formatMegabytes(value: number): string {
  return new Intl.NumberFormat(locale.value).format(value);
}
</script>

<style scoped src="./HomePortalBanner.css" />
