import { describe, expect, it } from 'vitest';

import { DEFAULT_LIST_STATE, SortDir, SortKey, TASKS, TaskStatus } from '../model';
import { queryTasks } from './list.utils.ts';

describe('queryTasks', () => {
  it('hides archived tasks and pages by five, newest first', () => {
    const page = queryTasks(TASKS, DEFAULT_LIST_STATE);
    expect(page).toMatchObject({ total: 20, page: 1, pageCount: 4 });
    expect(page.rows.map(({ id }) => id)).toEqual(['T-24', 'T-23', 'T-22', 'T-21', 'T-19']);
  });

  it('filters, searches and sorts', () => {
    const page = queryTasks(TASKS, {
      ...DEFAULT_LIST_STATE,
      q: 'REPORT',
      status: TaskStatus.OPEN,
      sort: SortKey.TITLE,
      dir: SortDir.ASC,
      archived: true,
    });
    expect(page.rows.map(({ title }) => title)).toEqual(['Sync report 2', 'Sync report 3']);
  });

  it('clamps a page beyond the last one', () => {
    const page = queryTasks(TASKS, { ...DEFAULT_LIST_STATE, status: TaskStatus.DONE, page: 9 });
    expect(page).toMatchObject({ page: 2, pageCount: 2 });
  });
});
