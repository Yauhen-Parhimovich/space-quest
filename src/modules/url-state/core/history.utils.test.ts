import { describe, expect, it } from 'vitest';

import {
  createHistory,
  getCurrentEntry,
  goBack,
  goForward,
  pushEntry,
  replaceEntry,
} from './history.utils.ts';

describe('history', () => {
  it('pushes, goes back and forward like the browser', () => {
    const history = pushEntry(pushEntry(createHistory(''), '?page=2'), '?page=3');
    const back = goBack(goBack(history));
    expect(getCurrentEntry(back)).toBe('');
    expect(getCurrentEntry(goForward(back))).toBe('?page=2');
    expect(goBack(back)).toEqual(back);
  });

  it('drops the forward entries on a new push and skips a repeated url', () => {
    const history = goBack(pushEntry(createHistory(''), '?page=2'));
    expect(pushEntry(history, '?sort=title')).toEqual({ entries: ['', '?sort=title'], index: 1 });
    expect(pushEntry(history, '')).toBe(history);
  });

  it('replaces the current entry in place', () => {
    expect(replaceEntry(createHistory('?q=a'), '?q=ab')).toEqual({ entries: ['?q=ab'], index: 0 });
  });
});
