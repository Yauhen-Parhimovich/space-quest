<template>
  <main class="app">
    <h1 class="app__title">{{ title }}</h1>
  </main>
</template>

<script setup lang="ts">
const title = 'Dev Quest Universe';
</script>

<style scoped>
.app {
  display: grid;
  place-items: center;
  min-height: 100vh;
  font-family: var(--dq-font-family-sans);
  color: var(--dq-color-text-base);
  background: var(--dq-color-bg-base);
}
</style>
