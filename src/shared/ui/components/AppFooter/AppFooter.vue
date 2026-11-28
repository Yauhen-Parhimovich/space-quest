<template>
  <footer class="app-footer">
    <div class="app-footer__start"><slot /></div>
    <div v-if="slots.end" class="app-footer__end"><slot name="end" /></div>
  </footer>
</template>

<script setup lang="ts">
/** Page footer: meta text on the start side, links or controls on the end side. */
const slots = defineSlots<{ default(): unknown; end?(): unknown }>();
</script>

<style scoped>
.app-footer {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dq-space-5);
  justify-content: space-between;
  padding: var(--dq-space-10) 0 var(--dq-space-3);
  font-size: var(--dq-font-size-2xs);
  line-height: var(--dq-font-leading-normal);
  color: var(--dq-color-text-muted);
  border-top: 1px solid var(--dq-color-line-base);
}

.app-footer__end {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dq-space-4);
}
</style>
