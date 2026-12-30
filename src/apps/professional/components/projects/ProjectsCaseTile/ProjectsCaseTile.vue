<template>
  <app-card tag="li" class="projects-case-tile" interactive>
    <template #header>
      <p class="dq-eyebrow">{{ kindLabel }}</p>
    </template>
    <h3 class="dq-title">
      <nuxt-link class="app-card-link projects-case-tile__link" :to="caseTo">
        {{ item.label }}
      </nuxt-link>
    </h3>
    <p class="projects-case-tile__title">{{ item.title }}</p>
    <p class="projects-case-tile__summary dq-body-sm">{{ item.summary }}</p>
    <template #footer>
      <div class="projects-case-tile__row">
        <app-status-badge :tone="statusTone">{{ statusLabel }}</app-status-badge>
        <app-status-badge v-if="hasDemoBadge" :tone="Tone.ACCENT">{{ demoLabel }}</app-status-badge>
      </div>
      <div v-if="hasStack" class="projects-case-tile__row">
        <app-tag v-for="tech in item.stack" :key="tech">{{ tech }}</app-tag>
      </div>
    </template>
  </app-card>
</template>

<script setup lang="ts">
import { CASE_STATUS_TONE, getCasePath, getCaseStatus } from '~/model';
import { computed } from 'vue';

import { AppCard, AppStatusBadge, AppTag, Tone } from '@shared/ui';
import { DemoKind } from '@modules/content';

import type { ProjectsCaseTileProps } from './ProjectsCaseTile.types.ts';

/** Запись каталога с бейджами статуса; вся карточка ведёт на страницу кейса. */
const { item } = defineProps<ProjectsCaseTileProps>();

const { t } = useI18n();
const localePath = useLocalePath();

const caseTo = computed(() => localePath(getCasePath(item.slug)));
const kindLabel = computed(() => t(`projects.kind.${item.kind}`));
const status = computed(() => getCaseStatus(item));
const statusTone = computed(() => CASE_STATUS_TONE[status.value]);
const statusLabel = computed(() => t(`projects.status.${status.value}.label`));
const hasDemoBadge = computed(() => item.publication.demo !== DemoKind.NONE);
/** Пустой стек — не подтверждён (личные проекты), ряда нет. */
const hasStack = computed(() => item.stack.length > 0);
const demoLabel = computed(() => t(`projects.demo.${item.publication.demo}.label`));
</script>

<style scoped src="./ProjectsCaseTile.css" />
