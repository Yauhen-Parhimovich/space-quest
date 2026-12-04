<template>
  <component
    :is="host"
    v-bind="hostProps"
    @select="handleSelect"
    @flight-done="handleFlightDone"
    @error="handleError"
    @ready="handleReady"
  >
    <slot />
  </component>
</template>

<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';
import type { Component } from 'vue';

import { FlatRenderHost, RenderErrorCode, RenderMode, toRenderError } from '@modules/renderer';
import type { CameraRequest, RenderError } from '@modules/renderer';

import { loadThreeRenderHost } from './threeRenderHost.loader.ts';
import type {
  AdaptiveRenderHostEmits,
  AdaptiveRenderHostProps,
  AdaptiveRenderHostSlots,
} from './AdaptiveRenderHost.types.ts';

/**
 * Render host с выбором реализации: 2D сразу, 3D — после ленивой загрузки Three.js (пока чанк
 * грузится, сцена доступна в 2D). Любая ошибка 3D — чанк не загрузился, нет WebGL, контекст
 * потерян и не вернулся — переводит сцену на 2D до конца жизни компонента; ошибка передаётся
 * приложению. Камера и выбор живут в props, поэтому смена реализации их не теряет.
 */
const { mode, scene, label, camera, quality, reducedMotion, ship } =
  defineProps<AdaptiveRenderHostProps>();

const emit = defineEmits<AdaptiveRenderHostEmits>();

defineSlots<AdaptiveRenderHostSlots>();

const threeHost = shallowRef<Component>();
const failed = shallowRef(false);

const useThree = computed(() => mode !== RenderMode.FLAT && !failed.value);

const host = computed(() =>
  useThree.value ? (threeHost.value ?? FlatRenderHost) : FlatRenderHost,
);

const hostProps = computed(() => ({ scene, label, camera, quality, reducedMotion, ship }));

function handleSelect(id: string): void {
  emit('select', id);
}

function handleFlightDone(request: CameraRequest): void {
  emit('flight-done', request);
}

function handleReady(readyMode: RenderMode): void {
  emit('ready', readyMode);
}

function handleError(error: RenderError): void {
  failed.value = true;
  emit('error', error);
}

async function loadThree(): Promise<void> {
  if (!useThree.value || threeHost.value !== undefined) {
    return;
  }
  try {
    threeHost.value = await loadThreeRenderHost();
  } catch (cause) {
    handleError(toRenderError(cause, RenderErrorCode.LOAD_FAILED));
  }
}

watch(useThree, loadThree, { immediate: true });
</script>
