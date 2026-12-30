import { describe, expect, it } from 'vitest';

import {
  CaseKind,
  getCasesByKind,
  loadContentBundle,
  Locale,
  PublicationStatus,
} from '@modules/content';
import { createCaseStudy } from '@modules/content/testing';

import { FEATURED_CASE_IDS } from './projects.constants.ts';
import { CaseFilter, CaseStatus } from './projects.enums.ts';
import {
  buildCatalogueQuery,
  filterCases,
  getCaseStatus,
  getFeaturedCases,
  toCatalogueState,
} from './projects.utils.ts';

describe('getFeaturedCases', () => {
  const cases = [
    createCaseStudy({ id: 'G-01', slug: 'one' }),
    createCaseStudy({ id: 'G-02', slug: 'two' }),
    createCaseStudy({ id: 'G-04', slug: 'four' }),
  ];

  it('keeps the requested order', () => {
    expect(getFeaturedCases(cases, ['G-04', 'G-01']).map(({ id }) => id)).toEqual(['G-04', 'G-01']);
  });

  it('skips unknown IDs', () => {
    expect(getFeaturedCases(cases, ['G-09', 'G-02']).map(({ id }) => id)).toEqual(['G-02']);
  });

  it('features only cases with a confirmed status', async () => {
    const { caseStudies } = await loadContentBundle(Locale.RU);
    const featured = getFeaturedCases(caseStudies, FEATURED_CASE_IDS);
    expect(featured).toHaveLength(FEATURED_CASE_IDS.length);
    expect(
      featured.every(({ publication }) => publication.status === PublicationStatus.APPROVED_PUBLIC),
    ).toBe(true);
  });
});

describe('getCaseStatus', () => {
  it('shows commercial experience for engineering cases and the stage for personal ones', () => {
    expect(getCaseStatus(createCaseStudy())).toBe(CaseStatus.COMMERCIAL);
    expect(
      getCaseStatus(createCaseStudy({ id: 'H-01', kind: CaseKind.INDEPENDENT, stage: 'mvp' })),
    ).toBe(CaseStatus.MVP);
  });

  it('publishes only confirmed evidence, because the interface shows no status next to it', async () => {
    const { caseStudies } = await loadContentBundle(Locale.RU);
    const claims = caseStudies.flatMap(({ engineering }) => engineering.claims);
    expect(claims.every(({ status }) => status === PublicationStatus.APPROVED_PUBLIC)).toBe(true);
  });
});

describe('toCatalogueState', () => {
  it('reads the kind and the search', () => {
    expect(toCatalogueState({ kind: 'independent', q: 'vue' })).toEqual({
      filter: CaseFilter.INDEPENDENT,
      search: 'vue',
    });
  });

  it('falls back to defaults for missing or unknown values', () => {
    expect(toCatalogueState({ kind: 'secret' })).toEqual({ filter: CaseFilter.ALL, search: '' });
    expect(toCatalogueState({ kind: null, q: [null] })).toEqual({
      filter: CaseFilter.ALL,
      search: '',
    });
  });

  it('takes the first value of a repeated key', () => {
    expect(toCatalogueState({ kind: ['engineering', 'independent'], q: ['a', 'b'] })).toEqual({
      filter: CaseFilter.ENGINEERING,
      search: 'a',
    });
  });
});

describe('buildCatalogueQuery', () => {
  it('omits defaults', () => {
    expect(buildCatalogueQuery({ filter: CaseFilter.ALL, search: '  ' })).toEqual({});
  });

  it('keeps a non-default kind and a trimmed search', () => {
    expect(buildCatalogueQuery({ filter: CaseFilter.ENGINEERING, search: ' api ' })).toEqual({
      kind: 'engineering',
      q: 'api',
    });
  });

  it('round-trips through toCatalogueState', () => {
    const state = { filter: CaseFilter.INDEPENDENT, search: 'booking' };

    expect(toCatalogueState(buildCatalogueQuery(state))).toEqual(state);
  });
});

describe('filterCases', () => {
  it('shows as many engineering cases as the home page counts', async () => {
    const { caseStudies } = await loadContentBundle(Locale.RU);
    const shown = filterCases(caseStudies, { filter: CaseFilter.ENGINEERING, search: '' });

    expect(shown).toHaveLength(getCasesByKind(caseStudies, CaseKind.ENGINEERING).length);
  });

  const cases = [
    createCaseStudy({
      id: 'G-01',
      slug: 'api',
      label: 'API Independence',
      title: 'One interface',
      stack: ['Vue 3', 'Zod'],
    }),
    createCaseStudy({
      id: 'H-01',
      slug: 'booking',
      kind: 'independent',
      label: 'Client Booking',
      summary: 'Online booking',
    }),
  ];

  function getIds(filter: CaseFilter, search = ''): string[] {
    return filterCases(cases, { filter, search }).map(({ id }) => id);
  }

  it('returns everything for the default state', () => {
    expect(getIds(CaseFilter.ALL)).toEqual(['G-01', 'H-01']);
  });

  it('filters by kind', () => {
    expect(getIds(CaseFilter.ENGINEERING)).toEqual(['G-01']);
    expect(getIds(CaseFilter.INDEPENDENT)).toEqual(['H-01']);
  });

  it('searches label, title, summary and stack case-insensitively', () => {
    expect(getIds(CaseFilter.ALL, 'ONE interface')).toEqual(['G-01']);
    expect(getIds(CaseFilter.ALL, 'zod')).toEqual(['G-01']);
    expect(getIds(CaseFilter.ALL, 'online')).toEqual(['H-01']);
  });

  it('requires every word and combines with the kind', () => {
    expect(getIds(CaseFilter.ALL, 'api booking')).toEqual([]);
    expect(getIds(CaseFilter.INDEPENDENT, 'vue')).toEqual([]);
  });
});
