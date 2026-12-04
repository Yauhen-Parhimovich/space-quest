<template>
  <space-shell>
    <router-view />
  </space-shell>
</template>

<script setup lang="ts">
import { useSpaceAudio } from './audio';
import { SpaceShell } from './components';
import { useEchoSignal } from './echo';

/** Фрагменты ECHO выдаются в корне: условие может выполниться на любом экране. */
useEchoSignal();
/** Звук вех и фрагментов ECHO; запуск после перезагрузки — только по жесту пользователя. */
useSpaceAudio();
</script>
