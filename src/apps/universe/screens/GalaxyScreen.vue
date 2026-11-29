<template>
  <div class="galaxy-screen">
    <screen-header v-bind="header" />
    <section class="galaxy-screen__systems" aria-labelledby="galaxy-systems-title">
      <h2 id="galaxy-systems-title" class="dq-heading-md">{{ labels.sectorsTitle }}</h2>
      <ul class="galaxy-screen__grid">
        <app-card v-for="sector in sectors" :key="sector.id" tag="li" interactive>
          <p class="dq-eyebrow">{{ sector.eyebrow }}</p>
          <h3 class="dq-heading-sm">
            <router-link class="galaxy-screen__link" :to="sector.path">{{
              sector.name
            }}</router-link>
          </h3>
          <p class="galaxy-screen__summary dq-body-sm">{{ sector.summary }}</p>
        </app-card>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppCard } from '@shared/ui';

import { ScreenHeader } from '../components';
import { useUniverseContext } from '../composables';

/** Карта галактики. Пока без рендерера (шаг 5.4) — доступный список систем. */
const { content, texts } = useUniverseContext();

const header = computed(() => ({
  eyebrow: texts.galaxy.eyebrow,
  title: texts.galaxy.title,
  lead: texts.galaxy.lead,
}));

const labels = computed(() => ({ sectorsTitle: texts.galaxy.sectorsTitle }));

const sectors = computed(() =>
  content.sectors.map((sector) => ({
    id: sector.id,
    name: sector.name,
    summary: sector.summary,
    eyebrow: `${texts.galaxy.sectorEyebrow} / ${sector.topic}`,
    path: `/sector/${sector.id}`,
  })),
);
</script>

<style scoped src="./GalaxyScreen.css" />
