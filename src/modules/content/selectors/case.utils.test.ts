import { describe, expect, it } from 'vitest';

import { loadContentBundle } from '../loader';
import { CaseKind, Locale } from '../model';
import { createCaseStudy } from '../testing';
import { getCasesByKind } from './case.utils.ts';

describe('getCasesByKind', () => {
  it('keeps only the requested kind in the source order', () => {
    const cases = [
      createCaseStudy({ id: 'G-02' }),
      createCaseStudy({ id: 'H-01', kind: 'independent' }),
      createCaseStudy({ id: 'G-01' }),
    ];

    expect(getCasesByKind(cases, CaseKind.ENGINEERING).map(({ id }) => id)).toEqual([
      'G-02',
      'G-01',
    ]);
    expect(getCasesByKind(cases, CaseKind.INDEPENDENT).map(({ id }) => id)).toEqual(['H-01']);
  });

  it('splits the real catalogue into kinds without losing a case', async () => {
    const { caseStudies } = await loadContentBundle(Locale.RU);
    const kinds = Object.values(CaseKind);

    const total = kinds.reduce((sum, kind) => sum + getCasesByKind(caseStudies, kind).length, 0);

    expect(total).toBe(caseStudies.length);
  });
});
