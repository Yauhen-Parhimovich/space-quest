import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PROGRESS_STORAGE_KEY } from './progress.constants.ts';
import { ProgressEventType } from './progress.enums.ts';
import { useProgressStore } from './useProgressStore.ts';

function getStored(): unknown {
  const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
  return raw === null ? null : JSON.parse(raw);
}

describe('useProgressStore', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('counts an event once and persists it', () => {
    const progress = useProgressStore();

    expect(progress.recordEvent(ProgressEventType.SECTOR_VISIT, 'forge')).toBe(true);
    expect(progress.recordEvent(ProgressEventType.SECTOR_VISIT, 'forge')).toBe(false);

    expect(progress.countEvents(ProgressEventType.SECTOR_VISIT)).toBe(1);
    expect(getStored()).toMatchObject({
      schemaVersion: 3,
      events: [{ type: 'sector_visit', id: 'forge' }],
    });
  });

  it('persists the selected ship paint and clears it on reset', () => {
    const progress = useProgressStore();

    progress.selectShipPaint('ivory');
    setActivePinia(createPinia());
    const restored = useProgressStore();
    expect(restored.shipPaint).toBe('ivory');

    restored.resetProgress();
    expect(restored.shipPaint).toBeUndefined();
  });

  it('restores progress saved in a previous session', () => {
    useProgressStore().recordEvent(ProgressEventType.CASE_INSPECTED, 'G-01');
    setActivePinia(createPinia());

    expect(useProgressStore().checkRecorded(ProgressEventType.CASE_INSPECTED, 'G-01')).toBe(true);
  });

  it('starts over when stored data is broken', () => {
    localStorage.setItem(PROGRESS_STORAGE_KEY, '{broken');

    expect(useProgressStore().events).toEqual([]);
  });

  it('resets memory and storage', () => {
    const progress = useProgressStore();
    progress.recordEvent(ProgressEventType.SCAN, 'forge');

    progress.resetProgress();

    expect(progress.events).toEqual([]);
    expect(getStored()).toBeNull();
  });

  it('keeps working in memory when storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('denied');
    });
    const progress = useProgressStore();

    expect(progress.recordEvent(ProgressEventType.SECRET_FOUND, 'echo')).toBe(true);
    expect(progress.checkRecorded(ProgressEventType.SECRET_FOUND, 'echo')).toBe(true);
    expect(() => progress.resetProgress()).not.toThrow();
  });
});
