import { describe, expect, it, vi } from 'vitest';

import { createResourceCache } from './resourceCache.ts';

function createResource() {
  return { dispose: vi.fn<() => void>() };
}

describe('createResourceCache', () => {
  it('reuses a resource by key and creates it once', () => {
    const cache = createResourceCache<ReturnType<typeof createResource>>(4);
    const create = vi.fn<typeof createResource>(createResource);
    const first = cache.acquire('sphere', create);
    expect(cache.acquire('sphere', create)).toBe(first);
    expect(create).toHaveBeenCalledTimes(1);
    expect(cache.getSize()).toBe(1);
  });

  it('evicts least recently used resources outside the active set down to the limit', () => {
    const cache = createResourceCache<ReturnType<typeof createResource>>(2);
    const a = cache.acquire('a', createResource);
    const b = cache.acquire('b', createResource);
    const c = cache.acquire('c', createResource);
    cache.acquire('a', createResource);
    cache.trim(new Set(['a', 'c']));
    expect(b.dispose).toHaveBeenCalledTimes(1);
    expect(a.dispose).not.toHaveBeenCalled();
    expect(c.dispose).not.toHaveBeenCalled();
    expect(cache.getSize()).toBe(2);
  });

  it('keeps active resources even above the limit', () => {
    const cache = createResourceCache<ReturnType<typeof createResource>>(1);
    const a = cache.acquire('a', createResource);
    const b = cache.acquire('b', createResource);
    cache.trim(new Set(['a', 'b']));
    expect(a.dispose).not.toHaveBeenCalled();
    expect(b.dispose).not.toHaveBeenCalled();
    expect(cache.getSize()).toBe(2);
  });

  it('disposes everything on clear', () => {
    const cache = createResourceCache<ReturnType<typeof createResource>>(4);
    const a = cache.acquire('a', createResource);
    cache.clear();
    expect(a.dispose).toHaveBeenCalledTimes(1);
    expect(cache.getSize()).toBe(0);
  });
});
