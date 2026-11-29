import { describe, expect, it } from 'vitest';

import { createCaseStudy, createLabExperiment } from '@modules/content/testing';

import { LabDemo, LabEntryStatus, LabFilter } from './lab.enums.ts';
import {
  buildLabCatalogueQuery,
  buildLabEntries,
  filterLabEntries,
  getLabEntryBySlug,
  getLabPath,
  toLabCatalogueState,
} from './lab.utils.ts';

const cases = [
  createCaseStudy({ id: 'G-01', slug: 'api-independence', label: 'API Independence' }),
  createCaseStudy({ id: 'G-02', slug: 'complex-configuration' }),
  createCaseStudy({ id: 'G-03', slug: 'metadata-driven-ui' }),
];
const labs = [
  createLabExperiment({ id: 'L01', slug: 'contract-drift' }),
  createLabExperiment({ id: 'L02', slug: 'api-independence' }),
];

describe('getLabPath', () => {
  it('nests the entry under the lab section', () => {
    expect(getLabPath('contract-drift')).toBe('/lab/contract-drift');
  });
});

describe('buildLabEntries', () => {
  const entries = buildLabEntries(cases, labs);

  it('lists case sandboxes first, in the editorial order, then planned experiments', () => {
    expect(entries.map(({ id, status }) => [id, status])).toEqual([
      ['G-02', LabEntryStatus.DEMO],
      ['G-01', LabEntryStatus.DEMO],
      ['L01', LabEntryStatus.PLANNED],
    ]);
  });

  it('links a sandbox to its demo and titles it with the case label', () => {
    expect(getLabEntryBySlug(entries, 'api-independence')).toMatchObject({
      title: 'API Independence',
      demo: LabDemo.API_ADAPTER,
    });
  });

  it('skips a sandbox whose case is missing', () => {
    expect(buildLabEntries([], labs).map(({ id }) => id)).toEqual(['L01', 'L02']);
  });
});

describe('getLabEntryBySlug', () => {
  it('returns undefined for an unknown slug', () => {
    expect(getLabEntryBySlug(buildLabEntries(cases, labs), 'unknown')).toBeUndefined();
  });
});

describe('lab catalogue state', () => {
  it('reads a known status filter from the query', () => {
    expect(toLabCatalogueState({ status: ['planned', 'demo'] })).toEqual({
      filter: LabFilter.PLANNED,
    });
  });

  it('falls back to all for an unknown or missing filter', () => {
    expect(toLabCatalogueState({ status: 'archived' })).toEqual({ filter: LabFilter.ALL });
    expect(toLabCatalogueState({})).toEqual({ filter: LabFilter.ALL });
  });

  it('omits the default filter from the query', () => {
    expect(buildLabCatalogueQuery({ filter: LabFilter.ALL })).toEqual({});
    expect(buildLabCatalogueQuery({ filter: LabFilter.DEMO })).toEqual({ status: 'demo' });
  });
});

describe('filterLabEntries', () => {
  const entries = buildLabEntries(cases, labs);

  it('keeps every entry for all', () => {
    expect(filterLabEntries(entries, { filter: LabFilter.ALL })).toHaveLength(3);
  });

  it('keeps only entries with the selected status', () => {
    expect(filterLabEntries(entries, { filter: LabFilter.PLANNED }).map(({ id }) => id)).toEqual([
      'L01',
    ]);
  });
});
