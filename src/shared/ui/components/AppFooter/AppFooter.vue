<template>
  <footer class="app-footer">
    <div class="app-footer__start"><slot /></div>
    <div v-if="slots.end" class="app-footer__end"><slot name="end" /></div>
  </footer>
</template>

<script setup lang="ts">
import type { AppFooterSlots } from './AppFooter.types.ts';

/** Подвал страницы: мета-текст в начале, ссылки или элементы управления в конце. */
const slots = defineSlots<AppFooterSlots>();
</script>

<style scoped src="./AppFooter.css" />
