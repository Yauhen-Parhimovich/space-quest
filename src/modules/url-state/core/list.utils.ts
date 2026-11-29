import { PAGE_SIZE, SortDir, SortKey, TaskStatus } from '../model';
import type { ListPage, ListState, Task } from '../model';

function compareTasks(left: Task, right: Task, sort: SortKey): number {
  if (sort === SortKey.TITLE) {
    return left.title.localeCompare(right.title, 'en');
  }
  if (sort === SortKey.PRIORITY) {
    const byPriority = left.priority - right.priority;
    return byPriority === 0 ? left.id.localeCompare(right.id, 'en') : byPriority;
  }
  return left.createdAt.localeCompare(right.createdAt, 'en');
}

/** Выборка по состоянию списка; страница вне диапазона ограничивается последней. */
export function queryTasks(tasks: readonly Task[], state: ListState): ListPage {
  const query = state.q.toLowerCase();
  const sign = state.dir === SortDir.ASC ? 1 : -1;
  const filtered = tasks
    .filter(({ archived }) => state.archived || !archived)
    .filter(({ status }) => state.status === TaskStatus.ALL || status === state.status)
    .filter(({ title }) => title.toLowerCase().includes(query))
    .toSorted((left, right) => sign * compareTasks(left, right, state.sort));
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(state.page, pageCount);
  return {
    rows: filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: filtered.length,
    page,
    pageCount,
  };
}
