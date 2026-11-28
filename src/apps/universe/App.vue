<template>
  <main class="app">
    <h1 class="app__title dq-heading-md">{{ title }}</h1>
  </main>
</template>

<script setup lang="ts">
const title = 'Dev Quest Universe';
</script>

<style scoped>
.app {
  display: grid;
  place-items: center;
  min-height: 100dvh;
}
</style>
