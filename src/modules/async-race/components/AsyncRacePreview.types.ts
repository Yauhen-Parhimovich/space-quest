import type { AsyncRaceOutput, RaceEnd, RaceEventKind } from '../model';

/** Подписи превью; приложение передаёт их уже локализованными. */
export type AsyncRacePreviewLabels = {
  /** Статус экрана: результаты последнего запроса или устаревшие. */
  fresh: string;
  stale: string;
  typed: string;
  shown: string;
  /** Ни один ответ ещё не применён. */
  nothing: string;
  results: string;
  noResults: string;
  timeline: string;
  outcomes: Readonly<Record<RaceEnd, string>>;
  events: string;
  time: string;
  request: string;
  event: string;
  kinds: Readonly<Record<RaceEventKind, string>>;
  /** Единица времени после числа: «мс». */
  ms: string;
};

export type AsyncRacePreviewProps = {
  output: AsyncRaceOutput;
  labels: AsyncRacePreviewLabels;
};
