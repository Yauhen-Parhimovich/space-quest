<template>
  <div class="app-empty-state">
    <div v-if="slots.icon" class="app-empty-state__icon" aria-hidden="true">
      <slot name="icon" />
    </div>
    <p class="app-empty-state__title dq-subtitle">{{ title }}</p>
    <p v-if="description" class="app-empty-state__description dq-body-sm">{{ description }}</p>
    <div v-if="slots.action" class="app-empty-state__action"><slot name="action" /></div>
  </div>
</template>

<script setup lang="ts">
/** Nothing to show yet (empty filter result, planned section). Offers a way forward via `action`. */
const { title, description } = defineProps<{ title: string; description?: string }>();

const slots = defineSlots<{ icon?(): unknown; action?(): unknown }>();
</script>

<style scoped src="./AppEmptyState.css"></style>
