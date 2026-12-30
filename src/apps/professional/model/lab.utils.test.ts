import { describe, expect, it } from 'vitest';

import { createCaseStudy, createLabExperiment } from '@modules/content/testing';
import { LabDemo } from '@modules/lab-demos';

import { LabEntryStatus } from './lab.enums.ts';
import { buildLabEntries, getLabEntryBySlug, getLabPath } from './lab.utils.ts';

const cases = [
  createCaseStudy({ id: 'G-01', slug: 'api-independence', label: 'API Independence' }),
  createCaseStudy({ id: 'G-02', slug: 'complex-configuration' }),
  createCaseStudy({ id: 'G-03', slug: 'metadata-driven-ui' }),
];
const labs = [
  createLabExperiment({ id: 'L01', slug: 'contract-drift', title: 'Contract Drift' }),
  createLabExperiment({ id: 'L07', slug: 'api-independence' }),
  createLabExperiment({ id: 'L05', slug: 'temporal-identity' }),
  createLabExperiment({
    id: 'L02',
    slug: 'async-race',
    publication: { status: 'planned', demo: 'synthetic' },
  }),
];

describe('getLabPath', () => {
  it('nests the entry under the lab section', () => {
    expect(getLabPath('contract-drift')).toBe('/lab/contract-drift');
  });
});

describe('buildLabEntries', () => {
  const entries = buildLabEntries(cases, labs);

  it('lists only working sandboxes, in the editorial order', () => {
    expect(entries.map(({ id, status }) => [id, status])).toEqual([
      ['G-02', LabEntryStatus.DEMO],
      ['G-01', LabEntryStatus.DEMO],
      ['L01', LabEntryStatus.DEMO],
    ]);
  });

  it('hides a planned experiment even when a sandbox is wired to it', () => {
    expect(getLabEntryBySlug(entries, 'async-race')).toBeUndefined();
  });

  it('gives an experiment without a sandbox no entry and no page', () => {
    expect(getLabEntryBySlug(entries, 'temporal-identity')).toBeUndefined();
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
    expect(buildLabEntries([], labs.slice(1))).toEqual([]);
  });
});

describe('getLabEntryBySlug', () => {
  it('returns undefined for an unknown slug', () => {
    expect(getLabEntryBySlug(buildLabEntries(cases, labs), 'unknown')).toBeUndefined();
  });
});
