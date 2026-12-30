import { defineStore } from 'pinia';
import { computed, shallowRef } from 'vue';
import type { Component } from 'vue';

import type { CinematicRequest } from '../model';

/**
 * Слой ролика — ленивый чанк: движок перелёта и вид `chase` не нужны, пока игрок не полетел.
 * Тот же загрузчик стор зовёт при старте, поэтому к показу слоя чанк уже на месте.
 */
export async function loadCinematicLayer(): Promise<Component> {
  const { CinematicLayer } = await import('../cinematic');
  return CinematicLayer;
}

/**
 * Киношный перелёт (10.S9b): экран просит ролик, слой поверх приложения (`SpaceShell`) его
 * играет и сам меняет маршрут, по окончании — объявление для скринридера. Отлёт на карту
 * (10.S9d) ещё и масштабирует экран под слоем: станция уменьшается, карта наплывает сверху.
 */
export const useCinematicStore = defineStore('space-cinematic', () => {
  const request = shallowRef<CinematicRequest | undefined>();
  /** Чанк слоя загружен: слой можно показывать. */
  const ready = shallowRef(false);
  /** Последнее объявление о прибытии (`aria-live` в оболочке). */
  const announcement = shallowRef('');
  /** Масштаб экрана под слоем на время отлёта на карту; 1 — экран как есть. */
  const contentScale = shallowRef(1);

  const active = computed(() => request.value !== undefined);

  /** Запускает ролик; если чанк слоя не загрузился — бросает, и экран переходит сам. */
  async function start(next: CinematicRequest): Promise<void> {
    if (request.value !== undefined) {
      return;
    }
    request.value = next;
    announcement.value = '';
    try {
      await loadCinematicLayer();
      ready.value = true;
    } catch (error) {
      request.value = undefined;
      throw error;
    }
  }

  function finish(message: string): void {
    request.value = undefined;
    announcement.value = message;
    contentScale.value = 1;
  }

  function setContentScale(scale: number): void {
    contentScale.value = scale;
  }

  return { request, ready, active, announcement, contentScale, start, finish, setContentScale };
});
