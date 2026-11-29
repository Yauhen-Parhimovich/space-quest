import type { HistoryState, QueryProblem, QueryProblemKind, Task, UrlStateOutput } from '../model';

/** Подписи превью; приложение передаёт их уже локализованными. */
export type UrlStatePreviewLabels = {
  address: string;
  open: string;
  back: string;
  forward: string;
  /** Пустая query-строка — состояние по умолчанию. */
  defaultUrl: string;
  /** «Стр. 2 из 4 · 17 задач»: части собираются в превью. */
  page: string;
  of: string;
  tasks: string;
  id: string;
  title: string;
  status: string;
  priority: string;
  statuses: Readonly<Record<Task['status'], string>>;
  empty: string;
  problems: string;
  kinds: Readonly<Record<QueryProblemKind, string>>;
  history: string;
};

export type UrlStatePreviewProps = {
  output: UrlStateOutput;
  history: HistoryState;
  problems: readonly QueryProblem[];
  labels: UrlStatePreviewLabels;
};

export type UrlStatePreviewEmits = {
  back: [];
  forward: [];
  'open-link': [link: string];
};
