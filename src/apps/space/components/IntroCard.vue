<template>
  <app-dialog
    class="intro-card"
    open
    focus-title
    :eyebrow="labels.eyebrow"
    :title="labels.title"
    :description="labels.lead"
    :close-label="labels.close"
    @update:open="handleClose"
  >
    <p class="intro-card__route-title">{{ labels.route }}</p>
    <ol class="intro-card__steps">
      <li v-for="step in steps" :key="step.id" class="intro-card__step">
        <span class="intro-card__text">
          <strong class="intro-card__title">{{ step.title }}</strong>
          <span class="intro-card__summary">{{ step.text }}</span>
        </span>
        <span class="intro-card__code">{{ step.code }}</span>
      </li>
    </ol>
    <div class="intro-card__actions">
      <app-button @click="handleStart">{{ labels.start }}</app-button>
      <app-button :variant="ButtonVariant.SECONDARY" @click="handleClose">
        {{ labels.explore }}
      </app-button>
    </div>
    <p class="intro-card__note">{{ labels.note }}</p>
  </app-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppButton, AppDialog, ButtonVariant } from '@shared/ui';
import { SPACE_TOUR_MINUTES } from '@modules/content';

import { useSpaceContext } from '../composables';
import type { IntroCardEmits, IntroCardProps } from './IntroCard.types.ts';

/**
 * Карточка первого визита (макет 10.D3): что это за место, три точки быстрого маршрута и выбор —
 * маршрут или свобода. Esc, крестик и нажатие мимо — то же, что «Исследовать самостоятельно».
 * Открыта, пока смонтирована; на телефоне — лист у нижнего края.
 */
defineProps<IntroCardProps>();
const emit = defineEmits<IntroCardEmits>();

const { texts } = useSpaceContext();

const labels = computed(() => {
  const { duration, routeTitle } = texts.onboarding;
  return {
    ...texts.onboarding,
    route: `${routeTitle} · ${duration.before} ${SPACE_TOUR_MINUTES} ${duration.after}`,
  };
});

function handleStart(): void {
  emit('start');
}

function handleClose(): void {
  emit('close');
}
</script>

<style scoped src="./IntroCard.css" />
