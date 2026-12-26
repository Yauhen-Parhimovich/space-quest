import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CinematicKind } from '../model';
import { useCinematicStore } from './useCinematicStore.ts';

const load = vi.hoisted(() => ({ fail: false }));

// Чанк слоя: геттер бросает, как упавшая загрузка (модуль кешируется, фабрика — один раз).
vi.mock('../cinematic', () => ({
  get CinematicLayer(): object {
    if (load.fail) {
      throw new Error('offline');
    }
    return {};
  },
}));

const request = { kind: CinematicKind.FLIGHT, targetId: 'forge', path: '/sector/forge' };

describe('useCinematicStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    load.fail = false;
  });

  it('holds the flight until the layer finishes it with an announcement', async () => {
    const store = useCinematicStore();
    await store.start(request);
    expect(store.active).toBe(true);
    expect(store.ready).toBe(true);

    store.finish('Прибытие: FORGE');
    expect(store.active).toBe(false);
    expect(store.announcement).toBe('Прибытие: FORGE');
  });

  it('ignores a second flight while one is playing', async () => {
    const store = useCinematicStore();
    await store.start(request);
    await store.start({ kind: CinematicKind.FLIGHT, targetId: 'echo', path: '/sector/echo' });
    expect(store.request).toEqual(request);
  });

  it('drops the flight when the layer fails to load', async () => {
    load.fail = true;
    const store = useCinematicStore();
    await expect(store.start(request)).rejects.toThrow('offline');
    expect(store.active).toBe(false);
  });

  it('puts the screen under the layer back to its size when the return ends', async () => {
    const store = useCinematicStore();
    await store.start({ kind: CinematicKind.RETURN, originId: 'forge', path: '/?system=forge' });
    store.setContentScale(1.3);
    expect(store.contentScale).toBe(1.3);

    store.finish('');
    expect(store.contentScale).toBe(1);
  });
});
