<template>
  <section class="section-placeholder" aria-labelledby="section-placeholder-title">
    <p class="dq-eyebrow">{{ labels.mode }} / {{ title }}</p>
    <h1 id="section-placeholder-title" class="dq-heading-lg">{{ title }}</h1>
    <app-empty-state :title="labels.title" :description="labels.description">
      <template #action>
        <button-link :to="homePath" :variant="ButtonVariant.SECONDARY">
          {{ labels.toHome }}
        </button-link>
      </template>
    </app-empty-state>
  </section>
</template>

<script setup lang="ts">
import { usePageSeo } from '~/composables';
import { computed } from 'vue';
import type { Section } from '~/model';

import { AppEmptyState, ButtonVariant } from '@shared/ui';

import { ButtonLink } from '../ButtonLink';

/** Stand-in for a section whose plan step has not landed yet; keeps navigation free of 404s. */
const { section } = defineProps<{ section: Section }>();

const { t } = useI18n();
const localePath = useLocalePath();

const labels = computed(() => ({
  mode: t('site.mode'),
  title: t('placeholder.title'),
  description: t('placeholder.description'),
  toHome: t('actions.toHome'),
}));

const homePath = computed(() => localePath('/'));
const title = computed(() => t(`nav.${section}`));

usePageSeo(title, () => t('placeholder.description'));
</script>

<style scoped>
.section-placeholder {
  display: grid;
  gap: var(--dq-space-5);
}
</style>
