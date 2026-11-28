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

<style scoped>
.app-empty-state {
  display: flex;
  flex-direction: column;
  gap: var(--dq-space-2);
  align-items: center;
  padding: var(--dq-space-12) var(--dq-space-6);
  color: var(--dq-color-text-muted);
  text-align: center;
  border: 1px dashed var(--dq-color-line-base);
  border-radius: var(--dq-radius-md);
}

.app-empty-state__icon {
  font-size: var(--dq-font-size-2xl);
  color: var(--dq-color-accent-strong);
}

.app-empty-state__title {
  color: var(--dq-color-text-base);
}

.app-empty-state__description {
  max-width: 480px;
}

.app-empty-state__action {
  margin-top: var(--dq-space-3);
}
</style>
