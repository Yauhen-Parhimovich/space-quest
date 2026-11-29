import { SortDir, SortKey, TaskStatus } from './list.enums.ts';
import type { ListKey, ListState, Task } from './list.types.ts';

/** Состояние списка по умолчанию: такие значения в URL не пишутся. */
export const DEFAULT_LIST_STATE: ListState = {
  q: '',
  status: TaskStatus.ALL,
  sort: SortKey.CREATED,
  dir: SortDir.DESC,
  page: 1,
  archived: false,
};

/** Ключи query в порядке сериализации — ссылка для одного состояния всегда одна. */
export const LIST_KEYS: readonly ListKey[] = ['q', 'status', 'sort', 'dir', 'page', 'archived'];

/** Ключи, смена которых меняет выборку, — после них страница сбрасывается на первую. */
export const PAGE_RESET_KEYS: readonly ListKey[] = ['q', 'status', 'sort', 'dir', 'archived'];

export const PAGE_SIZE = 5;
export const PAGE_MAX = 10;
export const QUERY_MAX_LENGTH = 40;

const TASK_TITLES = [
  'Sync report',
  'Billing export',
  'Audit log',
  'Search index',
  'Access review',
  'Release notes',
  'Cache warmup',
  'Backup check',
];

/** Синтетические задачи: детерминированно из номера, без реальных данных. */
export const TASKS: readonly Task[] = Array.from({ length: 24 }, (_, index) => ({
  id: `T-${String(index + 1).padStart(2, '0')}`,
  title: `${TASK_TITLES[index % TASK_TITLES.length] ?? 'Task'} ${Math.floor(index / TASK_TITLES.length) + 1}`,
  status: index % 3 === 0 ? TaskStatus.DONE : TaskStatus.OPEN,
  priority: (index % 3) + 1,
  createdAt: `2026-02-${String(index + 1).padStart(2, '0')}`,
  archived: index % 5 === 4,
}));
