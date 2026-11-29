<template>
  <div v-if="view" class="mission-screen">
    <screen-header v-bind="view.header" />

    <section class="mission-screen__layer" aria-labelledby="mission-brief-title">
      <h2 id="mission-brief-title" class="dq-heading-md">{{ labels.brief }}</h2>
      <ul class="mission-screen__facts">
        <app-card v-for="fact in view.brief" :key="fact.id" tag="li">
          <h3 class="dq-eyebrow">{{ fact.label }}</h3>
          <p class="mission-screen__text dq-body">{{ fact.text }}</p>
        </app-card>
      </ul>
    </section>

    <section class="mission-screen__layer" aria-labelledby="mission-engineering-title">
      <h2 id="mission-engineering-title" class="dq-heading-md">{{ labels.engineering }}</h2>
      <p class="mission-screen__text dq-body">{{ view.context }}</p>
      <div v-if="hasStack" class="mission-screen__stack">
        <span class="dq-eyebrow">{{ labels.stack }}</span>
        <ul class="mission-screen__tags">
          <li v-for="item in view.stack" :key="item">
            <app-tag>{{ item }}</app-tag>
          </li>
        </ul>
      </div>
      <template v-if="hasTradeoffs">
        <h3 class="dq-heading-sm">{{ labels.tradeoffs }}</h3>
        <ul class="mission-screen__list dq-body">
          <li v-for="item in view.tradeoffs" :key="item">{{ item }}</li>
        </ul>
      </template>
      <template v-if="hasClaims">
        <h3 class="dq-heading-sm">{{ labels.claims }}</h3>
        <ul class="mission-screen__claims">
          <li v-for="claim in view.claims" :key="claim.id" class="mission-screen__claim">
            <app-status-badge>{{ claim.status }}</app-status-badge>
            <span class="dq-body">{{ claim.statement }}</span>
            <span v-if="claim.note" class="mission-screen__note dq-body-sm">{{ claim.note }}</span>
          </li>
        </ul>
      </template>
    </section>

    <section class="mission-screen__layer" aria-labelledby="mission-explore-title">
      <h2 id="mission-explore-title" class="dq-heading-md">{{ labels.explore }}</h2>
      <p class="dq-body">
        {{ labels.sector }}:
        <router-link :to="view.sector.path">{{ view.sector.title }}</router-link>
      </p>
      <template v-if="hasLabs">
        <h3 class="dq-heading-sm">{{ labels.labs }}</h3>
        <ul class="mission-screen__list dq-body">
          <li v-for="lab in view.labs" :key="lab.id">{{ lab.title }}</li>
        </ul>
      </template>
    </section>

    <mission-challenge
      v-if="challenge"
      :challenge="challenge"
      :passed="challengePassed"
      @pass="handleChallengePass"
    />

    <screen-actions :professional-label="labels.toProfessional" />
  </div>
  <not-found-screen v-else />
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';

import { AppCard, AppStatusBadge, AppTag } from '@shared/ui';
import type { CaseStudy } from '@modules/content';

import { buildChallenge } from '../challenge';
import { MissionChallenge, ScreenActions, ScreenHeader } from '../components';
import { useSpaceContext } from '../composables';
import { findCaseStudy, findSector } from '../model';
import { ProgressEventType, useProgressStore } from '../progress';
import { getSectorPath } from '../scene';
import NotFoundScreen from './NotFoundScreen.vue';
import type { MissionScreenProps } from './MissionScreen.types.ts';

/**
 * Миссия по ID кейса: три слоя кейса — сводка, инженерная глубина, исследование. Открытие
 * известного кейса засчитывается один раз событием `case_inspected`.
 */
const { id } = defineProps<MissionScreenProps>();

const { content, texts } = useSpaceContext();
const progress = useProgressStore();

const study = computed(() => findCaseStudy(content, id));

const view = computed(() => study.value && buildView(study.value));

const challenge = computed(() =>
  study.value ? buildChallenge(content, study.value.id) : undefined,
);
const challengePassed = computed(() =>
  study.value ? progress.checkRecorded(ProgressEventType.CHALLENGE_PASSED, study.value.id) : false,
);

const hasStack = computed(() => (view.value?.stack.length ?? 0) > 0);
const hasTradeoffs = computed(() => (view.value?.tradeoffs.length ?? 0) > 0);
const hasClaims = computed(() => (view.value?.claims.length ?? 0) > 0);
const hasLabs = computed(() => (view.value?.labs.length ?? 0) > 0);

const labels = computed(() => ({
  ...texts.mission.layers,
  stack: texts.mission.stack,
  tradeoffs: texts.mission.tradeoffs,
  claims: texts.mission.claims,
  sector: texts.mission.sector,
  labs: texts.mission.labs,
  toProfessional: texts.mission.toProfessional,
}));

function buildView(source: CaseStudy) {
  const { brief, engineering, explore } = source;
  const sector = findSector(content, explore.sectorId);
  return {
    header: {
      eyebrow: `${texts.mission.eyebrow} / ${source.label}`,
      title: source.title,
      lead: source.summary,
    },
    brief: [
      { id: 'problem', label: texts.mission.problem, text: brief.problem },
      { id: 'decision', label: texts.mission.decision, text: brief.decision },
      { id: 'outcome', label: texts.mission.outcome, text: brief.outcome },
    ],
    context: engineering.context,
    stack: source.stack,
    tradeoffs: engineering.tradeoffs,
    claims: engineering.claims.map((claim, index) => ({
      id: `${index}`,
      statement: claim.statement,
      note: claim.note,
      status: texts.mission.status[claim.status],
    })),
    sector: {
      title: sector?.name ?? explore.sectorId,
      path: getSectorPath(explore.sectorId),
    },
    labs: explore.labIds.map((labId) => ({
      id: labId,
      title: content.labs.find((lab) => lab.id === labId)?.title ?? labId,
    })),
  };
}

function handleMissionOpen(caseId: string | undefined): void {
  if (caseId !== undefined) {
    progress.recordEvent(ProgressEventType.CASE_INSPECTED, caseId);
  }
}

function handleChallengePass(): void {
  if (study.value) {
    progress.recordEvent(ProgressEventType.CHALLENGE_PASSED, study.value.id);
  }
}

watch(() => study.value?.id, handleMissionOpen, { immediate: true });
</script>

<style scoped src="./MissionScreen.css" />
