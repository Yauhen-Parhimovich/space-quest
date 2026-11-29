import type { RaceEventKind, RaceFixture, RaceStrategy } from './race.enums.ts';

/** Чем закончился запрос. */
export type RaceEnd = Exclude<RaceEventKind, typeof RaceEventKind.SENT>;

/** Запрос на синтетической шкале времени (мс от первого запроса). */
export type RaceRequest = {
  id: number;
  query: string;
  sentAt: number;
  /** Искусственная задержка ответа. */
  delay: number;
};

export type RaceEvent = {
  time: number;
  requestId: number;
  query: string;
  kind: RaceEventKind;
};

/** Полоса запроса на шкале: от отправки до ответа или отмены. */
export type RaceTrack = {
  requestId: number;
  query: string;
  start: number;
  end: number;
  outcome: RaceEnd;
};

/** Итог прогона гонки — без исключений и без реальных таймеров. */
export type RaceOutcome = {
  events: readonly RaceEvent[];
  tracks: readonly RaceTrack[];
  /** Запрос, чьи результаты на экране в конце; `null`, если не применён ни один ответ. */
  shownQuery: string | null;
  /** Последний введённый запрос — то, что пользователь ждёт увидеть. */
  latestQuery: string;
  /** На экране результаты не последнего запроса. */
  stale: boolean;
  /** Момент последнего события, мс. */
  duration: number;
};

/** Вход эксперимента: стратегия, задержки двух ответов и интервал между запросами. */
export type AsyncRaceInput = {
  strategy: RaceStrategy;
  firstDelay: number;
  secondDelay: number;
  interval: number;
};

export type AsyncRaceOutput = RaceOutcome & {
  strategy: RaceStrategy;
  /** Результаты поиска, которые видит пользователь. */
  results: readonly string[];
};

/** Загрузчик данных; сигнал отмены передаётся в `fetch` или его аналог. */
export type SearchFetcher<TResult> = (query: string, signal: AbortSignal) => Promise<TResult>;

/** Обработчик ответа, который стратегия решила применить. */
export type SearchResultHandler<TResult> = (query: string, result: TResult) => void;

type RaceFieldTexts = { label: string; hint?: string };

/** Тексты эксперимента; приложение передаёт их уже локализованными. */
export type AsyncRaceTexts = {
  fields: Readonly<Record<keyof AsyncRaceInput, RaceFieldTexts>>;
  strategies: Readonly<Record<RaceStrategy, string>>;
  fixtures: Readonly<Record<RaceFixture, { label: string; description?: string }>>;
  issues: { stale: string; discarded: string };
};
