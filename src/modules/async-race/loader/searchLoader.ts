import { RaceStrategy } from '../model';
import type { SearchFetcher, SearchResultHandler } from '../model';

/**
 * Загрузчик поиска по мере ввода с выбранной стратегией против гонки ответов:
 * - `baseline` применяет каждый ответ — медленный старый ответ перезапишет свежий;
 * - `latest-wins` помнит номер последнего запроса и отбрасывает ответы на предыдущие;
 * - `abort` вдобавок отменяет предыдущий запрос через `AbortController`, не дожидаясь ответа.
 * Ошибка отменённого запроса не считается ошибкой; остальные пробрасываются вызывающему.
 */
export function createSearchLoader<TResult>(
  fetcher: SearchFetcher<TResult>,
  strategy: RaceStrategy,
  onResult: SearchResultHandler<TResult>,
): (query: string) => Promise<void> {
  let latestId = 0;
  let controller: AbortController | null = null;

  return async function load(query: string): Promise<void> {
    latestId += 1;
    const requestId = latestId;
    if (strategy === RaceStrategy.ABORT) {
      controller?.abort();
    }
    controller = new AbortController();
    const { signal } = controller;
    try {
      const result = await fetcher(query, signal);
      if (strategy !== RaceStrategy.BASELINE && requestId !== latestId) {
        return;
      }
      onResult(query, result);
    } catch (error) {
      if (!signal.aborted) {
        throw error;
      }
    }
  };
}
