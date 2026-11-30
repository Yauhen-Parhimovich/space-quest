import type { ResourceCache } from '../model';

/**
 * Ограниченный кэш GPU-ресурсов (геометрии, материалы) по ключу. Одинаковые объекты сцен
 * переиспользуют один ресурс вместо создания нового на каждую смену сцены. Лишнее вытесняется
 * только в `trim` и только из неиспользуемого текущей сценой: давно не нужное — первым.
 */
export function createResourceCache<T extends { dispose: () => void }>(
  limit: number,
): ResourceCache<T> {
  // Map хранит порядок вставки: переставляя ключ в конец при каждом обращении, получаем LRU.
  const entries = new Map<string, T>();

  function acquire(key: string, create: () => T): T {
    const cached = entries.get(key);
    const resource = cached ?? create();
    entries.delete(key);
    entries.set(key, resource);
    return resource;
  }

  function trim(active: ReadonlySet<string>): void {
    for (const [key, resource] of entries) {
      if (entries.size <= limit) {
        return;
      }
      if (!active.has(key)) {
        resource.dispose();
        entries.delete(key);
      }
    }
  }

  function clear(): void {
    for (const resource of entries.values()) {
      resource.dispose();
    }
    entries.clear();
  }

  return { acquire, trim, clear, getSize: () => entries.size };
}
