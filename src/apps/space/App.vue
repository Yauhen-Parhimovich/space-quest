<template>
  <space-shell>
    <router-view v-slot="{ Component }">
      <component :is="Component" :key="screenKey" />
    </router-view>
  </space-shell>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { useSpaceAudio } from './audio';
import { SpaceShell } from './components';
import { useSpaceNav } from './composables';
import { useEchoSignal } from './echo';
import { SCENE_ROUTES } from './model';
import { useRenderPreferenceStore } from './scene';

/** Фрагменты ECHO выдаются в корне: условие может выполниться на любом экране. */
useEchoSignal();
/** Звук вех и фрагментов ECHO; запуск после перезагрузки — только по жесту пользователя. */
useSpaceAudio();

const { location } = useSpaceNav();
const render = useRenderPreferenceStore();

/** Экран со сценой пересоздаётся при смене режима в HUD; остальные — нет. */
const screenKey = computed(() =>
  SCENE_ROUTES.has(location.value.name) ? `scene-${render.preference}` : 'static',
);
</script>
