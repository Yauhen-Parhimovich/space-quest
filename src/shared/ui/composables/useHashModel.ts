import { customRef, onBeforeUnmount, onMounted, watch } from 'vue';
import type { Ref } from 'vue';

/**
 * Двусторонняя привязка закрытого набора id к `location.hash` — deep-link на вкладки и слои
 * (`/projects/foo#engineering`). Безопасно для SSR: hash читается только после mount. Запись
 * идёт через `history.replaceState`, поэтому переключение вкладок не засоряет историю.
 */
export function useHashModel<T extends string>(allowed: readonly T[], fallback: T): Ref<T> {
  let current = fallback;
  // customRef сохраняет литеральный union `T` (shallowRef<T> расширяет его для generic `T`).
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
    // Сохраняем state записи истории роутера (Vue Router хранит там свою позицию).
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
