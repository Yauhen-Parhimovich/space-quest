import { onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';

import { checkCinematicShown, useCinematicPreferenceStore, useRenderSettings } from '../scene';
import { buildCinematicRequest } from './cinematicRoute.utils.ts';
import { useCinematicStore } from './useCinematicStore.ts';

/**
 * Ролики на переходах со станции (10.S9d): уход на карту — отлёт, к другой станции — перелёт от
 * текущей. Любой путь (кнопка «Назад», Esc, рейл, ссылки) идёт через роутер, поэтому переход
 * перехватывается здесь: он отменяется, а слой ролика сам сменит маршрут. Кнопка «Назад» браузера
 * ролик не играет — иначе история получила бы лишнюю запись. Ролик не загрузился — переход сразу.
 */
export function useCinematicRoutes(): void {
  const router = useRouter();
  const cinematic = useCinematicStore();
  const preference = useCinematicPreferenceStore();
  const settings = useRenderSettings();

  let popping = false;

  // Слушатель истории срабатывает раньше охранников перехода, начатого кнопкой «Назад»/«Вперёд».
  const stopListening = router.options.history.listen(() => {
    popping = true;
  });

  const removeGuard = router.beforeEach(async (to, from) => {
    const isPop = popping;
    popping = false;
    if (isPop || cinematic.active || !checkCinematicShown(preference.enabled, settings.value)) {
      return true;
    }
    const request = buildCinematicRequest(from, to);
    if (request === undefined) {
      return true;
    }
    try {
      await cinematic.start(request);
      return false;
    } catch (error) {
      console.warn('Space cinematic flight failed to load', error);
      return true;
    }
  });

  onBeforeUnmount(() => {
    stopListening();
    removeGuard();
  });
}
