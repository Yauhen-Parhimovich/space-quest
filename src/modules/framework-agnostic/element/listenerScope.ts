import type { ListenerScope } from '../model';

/** Учёт подписок: каждая подписка регистрируется, отписка удаляет её из учёта. */
export function createListenerScope(): ListenerScope {
  const releases = new Set<() => void>();

  function listen(target: EventTarget, type: string, handler: EventListener): () => void {
    target.addEventListener(type, handler);
    function release(): void {
      if (releases.delete(release)) {
        target.removeEventListener(type, handler);
      }
    }
    releases.add(release);
    return release;
  }

  function dispose(): void {
    for (const release of releases) {
      release();
    }
  }

  return { listen, count: () => releases.size, dispose };
}
