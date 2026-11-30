import { describe, expect, it } from 'vitest';

import { createCaseStudy, createLabExperiment } from '@modules/content/testing';
import { LabDemo } from '@modules/lab-demos';

import { LabEntryStatus, LabFilter } from './lab.enums.ts';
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
  createLabExperiment({ id: 'L01', slug: 'contract-drift', title: 'Contract Drift' }),
  createLabExperiment({ id: 'L07', slug: 'api-independence' }),
  createLabExperiment({ id: 'L05', slug: 'temporal-identity' }),
];

describe('getLabPath', () => {
  it('nests the entry under the lab section', () => {
    expect(getLabPath('contract-drift')).toBe('/lab/contract-drift');
  });
});

describe('buildLabEntries', () => {
  const entries = buildLabEntries(cases, labs);

  it('lists sandboxes first, in the editorial order, then planned experiments', () => {
    expect(entries.map(({ id, status }) => [id, status])).toEqual([
      ['G-02', LabEntryStatus.DEMO],
      ['G-01', LabEntryStatus.DEMO],
      ['L01', LabEntryStatus.DEMO],
      ['L05', LabEntryStatus.PLANNED],
    ]);
  });

  it('links a case sandbox to its demo and case, titled with the case label', () => {
    expect(getLabEntryBySlug(entries, 'api-independence')).toMatchObject({
      title: 'API Independence',
      demo: LabDemo.API_ADAPTER,
      caseSlug: 'api-independence',
    });
  });

  it('turns an implemented experiment into a sandbox without a case', () => {
    const entry = getLabEntryBySlug(entries, 'contract-drift');
    expect(entry).toMatchObject({ title: 'Contract Drift', demo: LabDemo.CONTRACT_DRIFT });
    expect(entry).not.toHaveProperty('caseSlug');
  });

  it('skips a sandbox whose source is missing', () => {
    expect(buildLabEntries([], labs.slice(1)).map(({ id }) => id)).toEqual(['L07', 'L05']);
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
    expect(filterLabEntries(entries, { filter: LabFilter.ALL })).toHaveLength(4);
  });

  it('keeps only entries with the selected status', () => {
    expect(filterLabEntries(entries, { filter: LabFilter.PLANNED }).map(({ id }) => id)).toEqual([
      'L05',
    ]);
  });
});
