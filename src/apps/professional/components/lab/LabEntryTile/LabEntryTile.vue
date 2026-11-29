<template>
  <app-card tag="li" class="lab-entry-tile" interactive>
    <template #header>
      <p class="dq-eyebrow">{{ item.id }}</p>
    </template>
    <h3 class="dq-title">
      <nuxt-link class="app-card-link lab-entry-tile__link" :to="entryTo">
        {{ item.title }}
      </nuxt-link>
    </h3>
    <p class="lab-entry-tile__summary dq-body-sm">{{ item.summary }}</p>
    <template #footer>
      <app-status-badge :tone="statusTone">{{ statusLabel }}</app-status-badge>
    </template>
  </app-card>
</template>

<script setup lang="ts">
import { getLabPath, LAB_STATUS_TONE } from '~/model';
import { computed } from 'vue';

import { AppCard, AppStatusBadge } from '@shared/ui';

import type { LabEntryTileProps } from './LabEntryTile.types.ts';

/** Запись каталога лаборатории со статусом; вся карточка ведёт на страницу эксперимента. */
const { item } = defineProps<LabEntryTileProps>();

const { t } = useI18n();
const localePath = useLocalePath();

const entryTo = computed(() => localePath(getLabPath(item.slug)));
const statusTone = computed(() => LAB_STATUS_TONE[item.status]);
const statusLabel = computed(() => t(`lab.status.${item.status}`));
</script>

<style scoped src="./LabEntryTile.css" />
