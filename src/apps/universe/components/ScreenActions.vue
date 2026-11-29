<template>
  <div class="screen-actions">
    <app-button :href="professionalHref">
      <span aria-hidden="true">↗</span> {{ professionalLabel }}
    </app-button>
    <router-link v-slot="{ href, navigate }" custom :to="galaxyPath">
      <app-button :href="href" :variant="ButtonVariant.QUIET" @click="navigate">
        <span aria-hidden="true">←</span> {{ labels.backToGalaxy }}
      </app-button>
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppButton, ButtonVariant } from '@shared/ui';

import { useUniverseContext, useUniverseNav } from '../composables';
import type { ScreenActionsProps } from './ScreenActions.types.ts';

/** Действия экрана: переход в Professional по смысловому ID и возврат к карте. */
defineProps<ScreenActionsProps>();

const { texts } = useUniverseContext();
const { professionalHref } = useUniverseNav();

const galaxyPath = '/';

const labels = computed(() => ({ backToGalaxy: texts.backToGalaxy }));
</script>

<style scoped src="./ScreenActions.css" />
