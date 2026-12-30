import type { BrowserStorage, SafeStorage, SafeStorageOptions } from './storage.types.ts';

/**
 * Хранилище браузера, которое не ломает приложение. Любая операция может бросить (приватный режим,
 * запрет cookies, переполнение квоты) — тогда данные живут только в памяти.
 */

/** `localStorage` или `undefined`, если доступ к нему запрещён. */
export function getBrowserStorage(): BrowserStorage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
}

/** `sessionStorage` (до закрытия вкладки) или `undefined`, если доступ к нему запрещён. */
export function getSessionStorage(): BrowserStorage | undefined {
  try {
    return globalThis.sessionStorage;
  } catch {
    return undefined;
  }
}

/**
 * Значение под ключом `key`. `parse` получает сырую строку (или `null`, если записи нет или
 * чтение упало) и сам решает, что делать с чужими и битыми данными; если `parse` бросит, он
 * вызывается ещё раз с `null` за значением по умолчанию.
 */
export function createSafeStorage<T>(
  key: string,
  parse: (raw: string | null) => T,
  options: SafeStorageOptions<T> = {},
): SafeStorage<T> {
  const storage = 'storage' in options ? options.storage : getBrowserStorage();
  const serialize = options.serialize ?? JSON.stringify;

  function load(): T {
    try {
      return parse(storage?.getItem(key) ?? null);
    } catch {
      return parse(null);
    }
  }

  function save(value: T): boolean {
    if (storage === undefined) {
      return false;
    }
    try {
      storage.setItem(key, serialize(value));
      return true;
    } catch {
      return false;
    }
  }

  function clear(): boolean {
    if (storage === undefined) {
      return false;
    }
    try {
      storage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  return { load, save, clear };
}
