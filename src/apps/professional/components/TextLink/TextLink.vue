<template>
  <NuxtLink v-slot="{ href, navigate }" custom :to="to">
    <AppLink :href="href ?? to" @click="navigate"><slot /></AppLink>
  </NuxtLink>
</template>

<script setup lang="ts">
import { AppLink } from '@shared/ui';

/** `AppLink` that navigates inside the app (client-side routing, modifier-clicks kept). */
const { to } = defineProps<{
  /** Localized app path. */
  to: string;
}>();

defineSlots<{ default(): unknown }>();
</script>
