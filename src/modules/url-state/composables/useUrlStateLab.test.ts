import { describe, expect, it } from 'vitest';
import { effectScope } from 'vue';

import { createUrlStateTexts } from '@modules/url-state/testing';

import { QueryProblemKind } from '../model';
import { useUrlStateLab } from './useUrlStateLab.ts';

function createLab() {
  const scope = effectScope();
  const lab = scope.run(() => useUrlStateLab(createUrlStateTexts()));
  if (lab === undefined) {
    throw new Error('lab is not created');
  }
  return lab;
}

describe('useUrlStateLab', () => {
  it('resets the page on a sort change and records it in the history', () => {
    const lab = createLab();
    lab.handleControlChange('page', 3);
    lab.handleControlChange('sort', 'title');
    expect(lab.experiment.snapshot.value.input.page).toBe(1);
    expect(lab.history.value).toEqual({ entries: ['', '?page=3', '?sort=title'], index: 2 });
  });

  it('replaces the history entry while typing', () => {
    const lab = createLab();
    lab.handleControlChange('q', 'a');
    lab.handleControlChange('q', 'au');
    expect(lab.history.value.entries).toEqual(['?q=au']);
  });

  it('restores the state on back and forward without new entries', () => {
    const lab = createLab();
    lab.handleControlChange('page', 2);
    lab.handleControlChange('status', 'done');
    lab.handleBack();
    expect(lab.experiment.snapshot.value.input).toMatchObject({ page: 2, status: 'all' });
    lab.handleForward();
    expect(lab.experiment.snapshot.value.input).toMatchObject({ page: 1, status: 'done' });
    expect(lab.history.value.entries).toHaveLength(3);
  });

  it('opens a pasted link and reports its problems', () => {
    const lab = createLab();
    lab.handleOpenLink('/lab/url-state?status=done&page=zero');
    expect(lab.experiment.snapshot.value.input).toMatchObject({ status: 'done', page: 1 });
    expect(lab.problems.value).toEqual([
      { key: 'page', raw: 'zero', kind: QueryProblemKind.INVALID },
    ]);
    expect(lab.history.value.entries.at(-1)).toBe('?status=done');
  });
});
