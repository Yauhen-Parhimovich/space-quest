import { describe, expect, it } from 'vitest';

import {
  DEFAULT_LIST_STATE,
  HistoryMode,
  QueryProblemKind,
  SortDir,
  SortKey,
  TaskStatus,
} from '../model';
import { applyListChange, getHistoryMode, parseQuery, serializeState } from './query.utils.ts';
import type { ListState } from '../model';

const deepLink: ListState = {
  q: 'report',
  status: TaskStatus.OPEN,
  sort: SortKey.PRIORITY,
  dir: SortDir.ASC,
  page: 2,
  archived: true,
};

describe('serializeState / parseQuery', () => {
  it('omits defaults and keeps a fixed key order', () => {
    expect(serializeState(DEFAULT_LIST_STATE)).toBe('');
    expect(serializeState(deepLink)).toBe(
      '?q=report&status=open&sort=priority&dir=asc&page=2&archived=1',
    );
  });

  it('round-trips any state through the URL', () => {
    expect(parseQuery(serializeState(deepLink))).toEqual({ state: deepLink, problems: [] });
  });

  it('decodes types instead of passing strings through', () => {
    expect(parseQuery('?page=3&archived=true').state).toMatchObject({ page: 3, archived: true });
  });

  it('replaces invalid values with defaults and reports every problem', () => {
    const parsed = parseQuery('?page=abc&sort=hack&archived=yes&utm=mail&page=2');
    expect(parsed.state).toEqual(DEFAULT_LIST_STATE);
    expect(parsed.problems).toEqual([
      { key: 'sort', raw: 'hack', kind: QueryProblemKind.INVALID },
      { key: 'page', raw: 'abc', kind: QueryProblemKind.INVALID },
      { key: 'archived', raw: 'yes', kind: QueryProblemKind.INVALID },
      { key: 'utm', raw: 'mail', kind: QueryProblemKind.UNKNOWN },
    ]);
  });

  it.each(['0', '11', '2.5', '-1'])('rejects page %s', (raw) => {
    expect(parseQuery(`?page=${raw}`).problems).toHaveLength(1);
  });
});

describe('applyListChange', () => {
  const onPage3 = { ...DEFAULT_LIST_STATE, page: 3 };

  it('resets the page when the selection changes', () => {
    expect(applyListChange(onPage3, { ...onPage3, sort: SortKey.TITLE }).page).toBe(1);
    expect(applyListChange(onPage3, { ...onPage3, q: 'sync' }).page).toBe(1);
  });

  it('keeps an explicit page change', () => {
    expect(applyListChange(onPage3, { ...onPage3, page: 4 }).page).toBe(4);
  });
});

describe('getHistoryMode', () => {
  it('replaces the entry while typing and pushes for discrete changes', () => {
    expect(getHistoryMode('q')).toBe(HistoryMode.REPLACE);
    expect(getHistoryMode('sort')).toBe(HistoryMode.PUSH);
  });
});
