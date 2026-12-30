<template>
  <div class="case-engineering">
    <section class="case-engineering__block">
      <h2 class="dq-eyebrow">{{ labels.contribution }}</h2>
      <p class="case-engineering__text">{{ engineering.contribution.role }}</p>
      <ul class="case-engineering__bullets case-engineering__muted">
        <li v-for="boundary in engineering.contribution.boundaries" :key="boundary">
          {{ boundary }}
        </li>
      </ul>
    </section>

    <section v-if="engineering.context" class="case-engineering__block">
      <h2 class="dq-eyebrow">{{ labels.context }}</h2>
      <p class="case-engineering__text">{{ engineering.context }}</p>
    </section>

    <case-scheme
      v-if="engineering.scheme"
      :title="labels.scheme"
      :note="labels.schemeNote"
      :steps="engineering.scheme"
    />

    <section v-if="hasSolutions" class="case-engineering__block">
      <h2 class="dq-eyebrow">{{ labels.solutions }}</h2>
      <ul class="case-engineering__solutions" role="list">
        <li v-for="solution in solutions" :key="solution.id" class="case-engineering__solution">
          <h3 class="dq-subtitle">{{ solution.title }}</h3>
          <p class="case-engineering__muted dq-body-sm">{{ solution.summary }}</p>
        </li>
      </ul>
    </section>

    <section v-if="hasTradeoffs" class="case-engineering__block">
      <h2 class="dq-eyebrow">{{ labels.tradeoffs }}</h2>
      <ul class="case-engineering__bullets">
        <li v-for="tradeoff in engineering.tradeoffs" :key="tradeoff">{{ tradeoff }}</li>
      </ul>
    </section>

    <section v-if="hasClaims" class="case-engineering__block">
      <h2 class="dq-eyebrow">{{ labels.evidence }}</h2>
      <ul class="case-engineering__claims" role="list">
        <li
          v-for="claim in engineering.claims"
          :key="claim.statement"
          class="case-engineering__claim"
        >
          <p>{{ claim.statement }}</p>
          <p v-if="claim.note" class="case-engineering__muted dq-body-sm">{{ claim.note }}</p>
        </li>
      </ul>
    </section>

    <section v-if="hasCompetencies" class="case-engineering__block">
      <h2 class="dq-eyebrow">{{ labels.competencies }}</h2>
      <ul class="case-engineering__tags" role="list">
        <li v-for="competency in competencies" :key="competency.id">
          <app-tag>{{ competency.label }}</app-tag>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppTag } from '@shared/ui';

import { CaseScheme } from '../CaseScheme';
import type { CaseEngineeringProps } from './CaseEngineering.types.ts';

/** Инженерный слой (3–5 мин): роль и границы вклада, контекст, схема, решения, компромиссы и доказательства. */
const { engineering, solutions, competencies } = defineProps<CaseEngineeringProps>();

const { t } = useI18n();

const labels = computed(() => ({
  contribution: t('case.engineering.contribution'),
  context: t('case.engineering.context'),
  scheme: t('case.engineering.scheme'),
  schemeNote: t('case.engineering.schemeNote'),
  solutions: t('case.engineering.solutions'),
  tradeoffs: t('case.engineering.tradeoffs'),
  evidence: t('case.engineering.evidence'),
  competencies: t('case.engineering.competencies'),
}));
const hasSolutions = computed(() => solutions.length > 0);
const hasTradeoffs = computed(() => engineering.tradeoffs.length > 0);
const hasClaims = computed(() => engineering.claims.length > 0);
const hasCompetencies = computed(() => competencies.length > 0);
</script>

<style scoped src="./CaseEngineering.css" />
