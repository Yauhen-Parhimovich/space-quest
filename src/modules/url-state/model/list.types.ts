import type { QueryProblemKind, SortDir, SortKey, TaskStatus, UrlFixture } from './list.enums.ts';

/** Состояние списка — вход эксперимента и содержимое query. */
export type ListState = {
  q: string;
  status: TaskStatus;
  sort: SortKey;
  dir: SortDir;
  page: number;
  archived: boolean;
};

export type ListKey = keyof ListState;

export type Task = {
  id: string;
  title: string;
  status: Exclude<TaskStatus, typeof TaskStatus.ALL>;
  priority: number;
  createdAt: string;
  archived: boolean;
};

/** Проблема разбора ссылки: значение заменено значением по умолчанию или ключ пропущен. */
export type QueryProblem = { key: string; raw: string; kind: QueryProblemKind };

export type ParsedQuery = { state: ListState; problems: readonly QueryProblem[] };

/** История навигации как у браузера: записи-ссылки и текущая позиция. */
export type HistoryState = { entries: readonly string[]; index: number };

export type ListPage = {
  rows: readonly Task[];
  total: number;
  /** Страница после ограничения диапазоном. */
  page: number;
  pageCount: number;
};

export type UrlStateOutput = ListPage & {
  state: ListState;
  /** Query-строка состояния, `?…` или пусто. */
  url: string;
  /** Разбор `url` возвращает то же состояние. */
  roundTrip: boolean;
};

type UrlFieldTexts = { label: string; hint?: string };

/** Тексты эксперимента; приложение передаёт их уже локализованными. */
export type UrlStateTexts = {
  fields: Readonly<Record<ListKey, UrlFieldTexts>>;
  statuses: Readonly<Record<TaskStatus, string>>;
  sorts: Readonly<Record<SortKey, string>>;
  dirs: Readonly<Record<SortDir, string>>;
  fixtures: Readonly<Record<UrlFixture, { label: string; description?: string }>>;
  issues: { pageClamped: string; roundTrip: string };
};
