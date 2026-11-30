import type { Component } from 'vue';

/**
 * Ленивая загрузка 3D render host: Three.js попадает в отдельный чанк и скачивается, только когда
 * приложение выбрало 3D-режим. Ошибку загрузки чанка обрабатывает вызывающий (fallback на 2D).
 */
export async function loadThreeRenderHost(): Promise<Component> {
  const loaded = await import('./ThreeRenderHost.vue');
  return loaded.default;
}
