<template>
  <section class="expertise-proof" :aria-labelledby="headingId">
    <div class="expertise-proof__head" aria-live="polite">
      <p class="dq-eyebrow">{{ labels.eyebrow }}</p>
      <h2 :id="headingId" class="dq-heading-sm">{{ item.area.label }}</h2>
    </div>

    <div class="expertise-proof__block">
      <h3 class="dq-eyebrow">{{ labels.skills }}</h3>
      <expertise-skill-list :skills="item.skills" />
    </div>

    <div class="expertise-proof__block">
      <h3 class="dq-eyebrow">{{ labels.cases }}</h3>
      <ul v-if="hasCases" class="expertise-proof__cases" role="list">
        <li v-for="caseItem in item.cases" :key="caseItem.id" class="expertise-proof__case">
          <text-link :to="getCaseTo(caseItem)">{{ caseItem.label }}</text-link>
          <span class="dq-meta">{{ caseItem.id }}</span>
        </li>
      </ul>
      <p v-else class="expertise-proof__muted dq-body-sm">{{ labels.noCases }}</p>
    </div>

    <p class="expertise-proof__note dq-body-sm">{{ labels.note }}</p>
  </section>
</template>

<script setup lang="ts">
import { TextLink } from '~/components/TextLink';
import { getCasePath } from '~/model';
import { computed, useId } from 'vue';

import type { CaseStudy } from '@modules/content';

import { ExpertiseSkillList } from '../ExpertiseSkillList';
import type { ExpertiseProofPanelProps } from './ExpertiseProofPanel.types.ts';

/** Evidence for the selected direction: its skills with depth and the cases behind them. */
const { item } = defineProps<ExpertiseProofPanelProps>();

const { t } = useI18n();
const localePath = useLocalePath();
const headingId = useId();

const labels = computed(() => ({
  eyebrow: t('expertise.proof.eyebrow'),
  skills: t('expertise.proof.skills'),
  cases: t('expertise.proof.cases'),
  noCases: t('expertise.proof.noCases'),
  note: t('expertise.proof.note'),
}));
const hasCases = computed(() => item.cases.length > 0);

function getCaseTo({ slug }: CaseStudy): string {
  return localePath(getCasePath(slug));
}
</script>

<style scoped src="./ExpertiseProofPanel.css" />
