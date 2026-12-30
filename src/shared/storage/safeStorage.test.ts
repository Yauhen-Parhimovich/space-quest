import { afterEach, describe, expect, it, vi } from 'vitest';

import { createSafeStorage, getBrowserStorage, getSessionStorage } from './safeStorage.ts';
import type { BrowserStorage } from './storage.types.ts';

const key = 'test-key';
const fallback = { count: 0 };

function parseCounter(raw: string | null): { count: number } {
  if (raw === null) {
    return fallback;
  }
  const value: unknown = JSON.parse(raw);
  if (typeof value === 'object' && value !== null && 'count' in value) {
    return { count: Number(value.count) };
  }
  return fallback;
}

/** Хранилище в памяти: unit-тесты `src/shared` идут в окружении node, без `localStorage`. */
function createMemoryStorage(): BrowserStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (name) => data.get(name) ?? null,
    setItem: (name, value) => {
      data.set(name, value);
    },
    removeItem: (name) => {
      data.delete(name);
    },
  };
}

function failQuota(): never {
  throw new DOMException('Quota exceeded', 'QuotaExceededError');
}

function failAccess(): never {
  throw new DOMException('Denied', 'SecurityError');
}

describe('createSafeStorage', () => {
  it('saves as JSON, loads back and clears the key', () => {
    const storage = createMemoryStorage();
    const counter = createSafeStorage(key, parseCounter, { storage });

    expect(counter.load()).toBe(fallback);
    expect(counter.save({ count: 3 })).toBe(true);
    expect(storage.data.get(key)).toBe('{"count":3}');
    expect(counter.load()).toEqual({ count: 3 });
    expect(counter.clear()).toBe(true);
    expect(storage.data.has(key)).toBe(false);
  });

  it('writes with a custom serializer', () => {
    const storage = createMemoryStorage();
    const mode = createSafeStorage(key, (raw) => raw ?? 'auto', {
      serialize: (value) => value,
      storage,
    });

    mode.save('2d');

    expect(storage.data.get(key)).toBe('2d');
    expect(mode.load()).toBe('2d');
  });

  it('falls back to the default on broken JSON', () => {
    const storage = createMemoryStorage();
    storage.data.set(key, '{broken');

    expect(createSafeStorage(key, parseCounter, { storage }).load()).toBe(fallback);
  });

  it('works in memory when there is no storage', () => {
    const counter = createSafeStorage(key, parseCounter, { storage: undefined });

    expect(counter.load()).toBe(fallback);
    expect(counter.save({ count: 1 })).toBe(false);
    expect(counter.clear()).toBe(false);
  });

  it('reports failure when storage throws, e.g. over quota', () => {
    const storage = { getItem: failQuota, setItem: failQuota, removeItem: failQuota };
    const counter = createSafeStorage(key, parseCounter, { storage });

    expect(counter.load()).toBe(fallback);
    expect(counter.save({ count: 1 })).toBe(false);
    expect(counter.clear()).toBe(false);
  });

  it('uses the browser storage by default', () => {
    const storage = createMemoryStorage();
    vi.stubGlobal('localStorage', storage);

    createSafeStorage(key, parseCounter).save({ count: 2 });

    expect(storage.data.get(key)).toBe('{"count":2}');
  });
});

describe.each([
  ['localStorage', getBrowserStorage],
  ['sessionStorage', getSessionStorage],
])('access to %s', (name, getStorage) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, name);

  afterEach(() => {
    vi.unstubAllGlobals();
    if (original === undefined) {
      Reflect.deleteProperty(globalThis, name);
    } else {
      Object.defineProperty(globalThis, name, original);
    }
  });

  it('returns the storage when it is available', () => {
    const storage = createMemoryStorage();
    vi.stubGlobal(name, storage);

    expect(getStorage()).toBe(storage);
  });

  it('returns undefined when access is denied', () => {
    Object.defineProperty(globalThis, name, { configurable: true, get: failAccess });

    expect(getStorage()).toBeUndefined();
  });
});
