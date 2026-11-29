import { computed, onMounted, shallowRef } from 'vue';
import type { WritableComputedRef } from 'vue';

/**
 * Двусторонняя связь замкнутого набора id с hash маршрута — глубокие ссылки на вкладки и слои
 * (`/projects/foo#engineering`). Аналог `useHashModel` из `@shared/ui` для Nuxt: URL здесь
 * принадлежит роутеру (он переписывает `location` при гидрации), поэтому hash читается из
 * маршрута. В предрендеренном HTML hash нет, до гидрации используется значение по умолчанию.
 */
export function useRouteHashModel<T extends string>(
  allowed: readonly T[],
  fallback: T,
): WritableComputedRef<T> {
  const route = useRoute();
  const router = useRouter();
  const isHydrated = shallowRef(false);

  onMounted(() => {
    isHydrated.value = true;
  });

  return computed({
    get: () => {
      if (!isHydrated.value) {
        return fallback;
      }
      const raw = decodeURIComponent(route.hash.slice(1));
      return allowed.find((id) => id === raw) ?? fallback;
    },
    set: (id: T) => {
      void router.replace({ query: route.query, hash: id === fallback ? '' : `#${id}` });
    },
  });
}
