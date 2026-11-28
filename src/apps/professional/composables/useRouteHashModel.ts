import { computed, onMounted, shallowRef } from 'vue';
import type { WritableComputedRef } from 'vue';

/**
 * Two-way binding between a closed set of ids and the route hash — deep links to tabs and layers
 * (`/projects/foo#engineering`). The Nuxt counterpart of `useHashModel` from `@shared/ui`: the
 * router owns the URL here (it rewrites `location` while hydrating), so the hash is read from the
 * route. The prerendered HTML has no hash, so the fallback is used until hydration.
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
