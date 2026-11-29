<template>
  <nuxt-layout>
    <section class="error-page" aria-labelledby="error-title">
      <p class="dq-eyebrow">{{ copy.eyebrow }}</p>
      <h1 id="error-title" class="dq-heading-lg">{{ copy.title }}</h1>
      <p class="error-page__description dq-lead">{{ copy.description }}</p>
      <app-button :href="homePath" @click.prevent="handleGoHome">
        {{ labels.toHome }}
      </app-button>
    </section>
  </nuxt-layout>
</template>

<script setup lang="ts">
import { useDocumentHead } from '~/composables';
import { computed } from 'vue';

import { AppButton } from '@shared/ui';

import type { ErrorProps } from './error.types.ts';

/** 404 и непредвиденные ошибки внутри обычной оболочки, с безопасным возвратом на главную. */
const { error } = defineProps<ErrorProps>();

useDocumentHead();

const { t } = useI18n();
const localePath = useLocalePath();

const labels = computed(() => ({
  toHome: t('actions.toHome'),
}));

const homePath = computed(() => localePath('/'));

const isNotFound = computed(() => error.statusCode === 404);

const copy = computed(() =>
  isNotFound.value
    ? {
        eyebrow: t('error.notFoundEyebrow'),
        title: t('error.notFoundTitle'),
        description: t('error.notFoundDescription'),
      }
    : {
        eyebrow: t('error.genericEyebrow'),
        title: t('error.genericTitle'),
        description: t('error.genericDescription'),
      },
);

useSeoMeta({ title: () => copy.value.title, robots: 'noindex' });

async function handleGoHome() {
  await clearError({ redirect: homePath.value });
}
</script>

<style scoped src="./error.css" />
