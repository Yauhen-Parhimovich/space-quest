<template>
  <space-shell>
    <router-view />
  </space-shell>
</template>

<script setup lang="ts">
import { SpaceShell } from './components';
import { useEchoSignal } from './echo';

/** Фрагменты ECHO выдаются в корне: условие может выполниться на любом экране. */
useEchoSignal();
</script>
