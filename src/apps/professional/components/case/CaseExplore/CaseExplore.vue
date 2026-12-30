<template>
  <div class="case-explore">
    <section class="case-explore__block">
      <h2 class="dq-eyebrow">{{ labels.labs }}</h2>
      <p class="case-explore__muted dq-body-sm">{{ labels.labsLead }}</p>
      <ul class="case-explore__labs" role="list">
        <lab-entry-tile v-for="item in sandboxes" :key="item.id" :item="item" />
      </ul>
      <div>
        <button-link :to="labsTo" :variant="ButtonVariant.SECONDARY">
          {{ labels.labsCta }} <span aria-hidden="true">→</span>
        </button-link>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ButtonLink } from '~/components/ButtonLink';
import { LabEntryTile } from '~/components/lab';
import { computed } from 'vue';

import { ButtonVariant } from '@shared/ui';

import type { CaseExploreProps } from './CaseExplore.types.ts';

/**
 * Слой «исследовать»: работающие песочницы кейса карточками каталога лаборатории. У кейса без
 * песочниц этого слоя нет (`getCaseLayers`).
 */
defineProps<CaseExploreProps>();

const { t } = useI18n();

const labels = computed(() => ({
  labs: t('case.explore.labs'),
  labsLead: t('case.explore.labsLead'),
  labsCta: t('case.explore.labsCta'),
}));
</script>

<style scoped src="./CaseExplore.css" />
