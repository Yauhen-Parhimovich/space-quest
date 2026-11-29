import { RACE_QUERIES, RaceEventKind, RaceStrategy, SEARCH_CATALOG } from '../model';
import type { AsyncRaceInput, RaceEnd, RaceEvent, RaceOutcome, RaceRequest } from '../model';

/** Запросы поиска по мере ввода: каждый следующий уходит через `interval` после предыдущего. */
export function buildRequests(input: AsyncRaceInput): RaceRequest[] {
  const delays = [input.firstDelay, input.secondDelay];
  return RACE_QUERIES.map((query, index) => ({
    id: index + 1,
    query,
    sentAt: index * input.interval,
    delay: delays[index] ?? input.secondDelay,
  }));
}

/** Момент, когда запрос отменён более новым (`abort`), или `null`, если он дождался ответа. */
function getAbortTime(request: RaceRequest, next: RaceRequest | undefined): number | null {
  if (next === undefined || next.sentAt >= request.sentAt + request.delay) {
    return null;
  }
  return next.sentAt;
}

/** Ответ пришёл, когда уже ушёл более новый запрос. */
function checkSuperseded(request: RaceRequest, requests: readonly RaceRequest[]): boolean {
  const arrival = request.sentAt + request.delay;
  return requests.some(({ sentAt, id }) => id > request.id && sentAt < arrival);
}

/** Чем и когда закончился запрос; `next` — запрос, ушедший сразу после него. */
function getEnd(
  request: RaceRequest,
  next: RaceRequest | undefined,
  requests: readonly RaceRequest[],
  strategy: RaceStrategy,
): { time: number; outcome: RaceEnd } {
  const arrival = request.sentAt + request.delay;
  if (strategy === RaceStrategy.ABORT) {
    const abortTime = getAbortTime(request, next);
    if (abortTime !== null) {
      return { time: abortTime, outcome: RaceEventKind.ABORTED };
    }
  }
  if (strategy !== RaceStrategy.BASELINE && checkSuperseded(request, requests)) {
    return { time: arrival, outcome: RaceEventKind.IGNORED };
  }
  return { time: arrival, outcome: RaceEventKind.APPLIED };
}

/** Порядок событий: по времени, при равенстве — по запросу, отправка раньше ответа. */
function compareEvents(left: RaceEvent, right: RaceEvent): number {
  if (left.time !== right.time) {
    return left.time - right.time;
  }
  const leftSent = left.kind === RaceEventKind.SENT;
  if (leftSent !== (right.kind === RaceEventKind.SENT)) {
    return leftSent ? -1 : 1;
  }
  return left.requestId - right.requestId;
}

/**
 * Детерминированный прогон гонки ответов на синтетической шкале времени: те же правила, что у
 * `createSearchLoader`, но без таймеров, поэтому результат можно показать и проверить целиком.
 */
export function simulateRace(
  requests: readonly RaceRequest[],
  strategy: RaceStrategy,
): RaceOutcome {
  const tracks = requests.map((request, index) => {
    const end = getEnd(request, requests[index + 1], requests, strategy);
    return {
      requestId: request.id,
      query: request.query,
      start: request.sentAt,
      end: end.time,
      outcome: end.outcome,
    };
  });
  const events = tracks
    .flatMap(({ requestId, query, start, end, outcome }) => [
      { time: start, requestId, query, kind: RaceEventKind.SENT },
      { time: end, requestId, query, kind: outcome },
    ])
    .toSorted(compareEvents);
  const applied = events.filter(({ kind }) => kind === RaceEventKind.APPLIED);
  const shownQuery = applied.at(-1)?.query ?? null;
  const latestQuery = requests.at(-1)?.query ?? '';
  return {
    events,
    tracks,
    shownQuery,
    latestQuery,
    stale: shownQuery !== null && shownQuery !== latestQuery,
    duration: Math.max(0, ...events.map(({ time }) => time)),
  };
}

/** Синтетический «сервер»: слова каталога, начинающиеся с запроса. */
export function searchCatalog(query: string | null): string[] {
  if (query === null) {
    return [];
  }
  return SEARCH_CATALOG.filter((word) => word.startsWith(query));
}
