<template>
  <nuxt-layout>
    <nuxt-page />
  </nuxt-layout>
</template>

<script setup lang="ts">
import { useDocumentHead } from '~/composables';

useDocumentHead();
</script>
