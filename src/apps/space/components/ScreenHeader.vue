<template>
  <header class="screen-header">
    <p class="dq-eyebrow">{{ eyebrow }}</p>
    <h1 class="dq-heading-lg">{{ title }}</h1>
    <p v-if="subtitle" class="screen-header__subtitle">{{ subtitle }}</p>
    <p v-if="lead" class="screen-header__lead dq-lead">{{ lead }}</p>
  </header>
</template>

<script setup lang="ts">
import type { ScreenHeaderProps } from './ScreenHeader.types.ts';

/** Заголовок экрана Space: надзаголовок, h1, подпись под ним и вводный абзац. */
defineProps<ScreenHeaderProps>();
</script>

<style scoped src="./ScreenHeader.css" />
