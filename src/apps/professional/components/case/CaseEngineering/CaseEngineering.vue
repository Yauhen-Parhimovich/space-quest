<template>
  <div class="case-engineering">
    <section class="case-engineering__block">
      <h2 class="dq-eyebrow">{{ labels.context }}</h2>
      <p class="case-engineering__text">{{ engineering.context }}</p>
    </section>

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
      <p class="case-engineering__muted dq-body-sm">{{ labels.evidenceLead }}</p>
      <ul class="case-engineering__claims" role="list">
        <li v-for="claim in claims" :key="claim.statement" class="case-engineering__claim">
          <app-status-badge :tone="claim.tone">{{ claim.statusLabel }}</app-status-badge>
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

    <p class="case-engineering__disclaimer dq-body-sm">{{ labels.disclaimer }}</p>
  </div>
</template>

<script setup lang="ts">
import { PUBLICATION_STATUS_TONE } from '~/model';
import { computed } from 'vue';

import { AppStatusBadge, AppTag } from '@shared/ui';
import type { CaseStudy, Competency, Solution } from '@modules/content';

/** Engineering layer (3–5 min): context, solutions, trade-offs and evidence notes with statuses. */
const { engineering, solutions, competencies } = defineProps<{
  engineering: CaseStudy['engineering'];
  solutions: Solution[];
  competencies: Competency[];
}>();

const { t } = useI18n();

const labels = computed(() => ({
  context: t('case.engineering.context'),
  solutions: t('case.engineering.solutions'),
  tradeoffs: t('case.engineering.tradeoffs'),
  evidence: t('case.engineering.evidence'),
  evidenceLead: t('case.engineering.evidenceLead'),
  competencies: t('case.engineering.competencies'),
  disclaimer: t('case.engineering.disclaimer'),
}));
const hasSolutions = computed(() => solutions.length > 0);
const hasTradeoffs = computed(() => engineering.tradeoffs.length > 0);
const hasClaims = computed(() => engineering.claims.length > 0);
const hasCompetencies = computed(() => competencies.length > 0);
const claims = computed(() =>
  engineering.claims.map(({ statement, status, note }) => ({
    statement,
    note: note ?? '',
    tone: PUBLICATION_STATUS_TONE[status],
    statusLabel: t(`projects.status.${status}.label`),
  })),
);
</script>

<style scoped>
.case-engineering {
  display: grid;
  gap: var(--dq-space-8);
}

.case-engineering__block {
  display: grid;
  gap: var(--dq-space-3);
}

.case-engineering__text {
  max-width: 68ch;
}

.case-engineering__muted {
  color: var(--dq-color-text-muted);
}

.case-engineering__solutions {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
  gap: var(--dq-space-3);
  padding: 0;
  margin: 0;
  list-style: none;
}

.case-engineering__solution {
  display: grid;
  gap: var(--dq-space-2);
  align-content: start;
  padding: var(--dq-space-4);
  border: 1px solid var(--dq-color-line-base);
  border-radius: var(--dq-radius-md);
}

.case-engineering__bullets {
  display: grid;
  gap: var(--dq-space-2);
  max-width: 68ch;
  padding-left: var(--dq-space-5);
  margin: 0;
}

.case-engineering__claims {
  display: grid;
  gap: var(--dq-space-3);
  padding: 0;
  margin: 0;
  list-style: none;
}

.case-engineering__claim {
  display: grid;
  gap: var(--dq-space-2);
  justify-items: start;
  max-width: 72ch;
  padding: var(--dq-space-4);
  background: var(--dq-color-surface-base);
  border-left: 2px solid var(--dq-color-accent-strong);
  border-radius: var(--dq-radius-xs);
}

.case-engineering__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dq-space-2);
  padding: 0;
  margin: 0;
  list-style: none;
}

.case-engineering__disclaimer {
  max-width: 72ch;
  padding: var(--dq-space-4) var(--dq-space-5);
  color: var(--dq-color-text-muted);
  border: 1px dashed var(--dq-color-line-base);
  border-radius: var(--dq-radius-lg);
}
</style>
