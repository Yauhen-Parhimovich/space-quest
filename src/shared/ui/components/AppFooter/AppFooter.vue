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

<style scoped src="./AppFooter.css"></style>
