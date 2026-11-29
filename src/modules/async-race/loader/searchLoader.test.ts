import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RaceStrategy } from '../model';
import { createSearchLoader } from './searchLoader.ts';

const delays: Readonly<Record<string, number>> = { ap: 1200, apple: 400 };

/** Синтетический fetch: отвечает через задержку запроса и честно реагирует на отмену. */
function fetchResult(query: string, signal: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(`results:${query}`), delays[query] ?? 0);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

async function typeQueries(strategy: RaceStrategy) {
  const shown: string[] = [];
  const fetcher = vi.fn<typeof fetchResult>(fetchResult);
  const load = createSearchLoader(fetcher, strategy, (_query, result) => shown.push(result));
  const first = load('ap');
  await vi.advanceTimersByTimeAsync(300);
  const second = load('apple');
  await vi.runAllTimersAsync();
  await Promise.all([first, second]);
  return { shown, signals: fetcher.mock.calls.map(([, signal]) => signal.aborted) };
}

describe('createSearchLoader', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('lets a slow old response overwrite the fresh one in the baseline', async () => {
    const { shown } = await typeQueries(RaceStrategy.BASELINE);
    expect(shown).toEqual(['results:apple', 'results:ap']);
  });

  it('ignores the outdated response with latest wins, without aborting it', async () => {
    const { shown, signals } = await typeQueries(RaceStrategy.LATEST_WINS);
    expect(shown).toEqual(['results:apple']);
    expect(signals).toEqual([false, false]);
  });

  it('aborts the previous request and swallows its abort error', async () => {
    const { shown, signals } = await typeQueries(RaceStrategy.ABORT);
    expect(shown).toEqual(['results:apple']);
    expect(signals).toEqual([true, false]);
  });

  it('rethrows a real error of the latest request', async () => {
    const load = createSearchLoader(
      () => Promise.reject(new Error('Network down')),
      RaceStrategy.ABORT,
      () => {
        // Ответ не ожидается.
      },
    );
    await expect(load('apple')).rejects.toThrow('Network down');
  });
});
