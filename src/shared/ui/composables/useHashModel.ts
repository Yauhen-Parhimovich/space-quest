import { customRef, onBeforeUnmount, onMounted, watch } from 'vue';
import type { Ref } from 'vue';

/**
 * Two-way binding between a closed set of ids and `location.hash` — deep links to tabs and
 * layers (`/projects/foo#engineering`). SSR-safe: the hash is read only after mount. Writing
 * uses `history.replaceState`, so switching tabs does not flood the back button.
 */
export function useHashModel<T extends string>(allowed: readonly T[], fallback: T): Ref<T> {
  let current = fallback;
  // customRef keeps the literal union `T` (shallowRef<T> widens it for generic `T`).
  const model = customRef<T>((track, trigger) => ({
    get() {
      track();
      return current;
    },
    set(value) {
      if (value !== current) {
        current = value;
        trigger();
      }
    },
  }));

  function readHash(): T | undefined {
    const raw = decodeURIComponent(location.hash.slice(1));
    return allowed.find((id) => id === raw);
  }

  function handleHashChange(): void {
    model.value = readHash() ?? fallback;
  }

  watch(model, (id) => {
    if (readHash() === id) {
      return;
    }
    const url = new URL(location.href);
    url.hash = id === fallback ? '' : encodeURIComponent(id);
    // Keep the router's history entry state (Vue Router stores its position there).
    const state: unknown = history.state;
    history.replaceState(state, '', url);
  });

  onMounted(() => {
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
  });

  onBeforeUnmount(() => window.removeEventListener('hashchange', handleHashChange));

  return model;
}
