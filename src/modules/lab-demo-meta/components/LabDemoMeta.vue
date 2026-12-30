<template>
  <section class="lab-demo-meta" :aria-labelledby="headingId">
    <h2 :id="headingId" class="dq-eyebrow">{{ labels.title }}</h2>
    <dl class="lab-demo-meta__list">
      <div class="lab-demo-meta__row">
        <dt>{{ labels.stack }}</dt>
        <dd>{{ stack }}</dd>
      </div>
      <div class="lab-demo-meta__row">
        <dt>{{ labels.contribution }}</dt>
        <dd>{{ labels.contributionText }}</dd>
      </div>
      <div class="lab-demo-meta__row">
        <dt>{{ labels.links }}</dt>
        <dd class="lab-demo-meta__links">
          <app-button
            :href="links.source"
            target="_blank"
            rel="noopener noreferrer"
            :variant="linkVariant"
            :size="linkSize"
          >
            {{ labels.source }} <span aria-hidden="true">↗</span>
            <span class="dq-visually-hidden">({{ labels.newTab }})</span>
          </app-button>
          <app-button
            :href="links.tests"
            target="_blank"
            rel="noopener noreferrer"
            :variant="linkVariant"
            :size="linkSize"
          >
            {{ labels.tests }} <span aria-hidden="true">↗</span>
            <span class="dq-visually-hidden">({{ labels.newTab }})</span>
          </app-button>
        </dd>
      </div>
    </dl>
  </section>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue';

import { AppButton, ButtonSize, ButtonVariant } from '@shared/ui';

import { getLabDemoLinks, LAB_DEMO_STACK } from '../model';
import { LAB_DEMO_META_LABELS } from './LabDemoMeta.constants.ts';
import type { LabDemoMetaProps } from './LabDemoMeta.types.ts';

/**
 * Блок «О песочнице»: фактический стек, вклад ИИ и ссылки на код и тесты в репозитории. Ссылки —
 * кнопками: `AppLink` потянул бы себя в начальный чанк Space, где его больше нигде нет.
 */
const { demo, locale } = defineProps<LabDemoMetaProps>();

const headingId = useId();
const linkVariant = ButtonVariant.SECONDARY;
const linkSize = ButtonSize.SM;

const labels = computed(() => LAB_DEMO_META_LABELS[locale]);

const stack = computed(() => LAB_DEMO_STACK[demo][locale]);

const links = computed(() => getLabDemoLinks(demo));
</script>

<style scoped src="./LabDemoMeta.css" />
