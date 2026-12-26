import { describe, expect, it } from 'vitest';

import {
  createCaseStudy,
  createCompetency,
  createContentBundle,
  createLabExperiment,
  createSector,
  createSolution,
} from '@modules/content/testing';

import { CaseLayer } from './case.enums.ts';
import {
  getCaseBySlug,
  getCasePath,
  getCaseRelations,
  getCaseSandboxes,
  getMissionUrl,
  getNextLayer,
} from './case.utils.ts';
import { LabEntryStatus } from './lab.enums.ts';
import type { LabEntry } from './lab.types.ts';

describe('getCaseBySlug', () => {
  const cases = [
    createCaseStudy({ id: 'G-01', slug: 'one' }),
    createCaseStudy({ id: 'G-02', slug: 'two' }),
  ];

  it('finds a case by its slug', () => {
    expect(getCaseBySlug(cases, 'two')?.id).toBe('G-02');
  });

  it('returns undefined for an unknown slug', () => {
    expect(getCaseBySlug(cases, 'three')).toBeUndefined();
  });
});

describe('getCasePath', () => {
  it('nests the case under the projects section', () => {
    expect(getCasePath('api-independence')).toBe('/projects/api-independence');
  });
});

describe('getCaseRelations', () => {
  const bundle = createContentBundle({
    solutions: [createSolution({ id: 'S01' }), createSolution({ id: 'S02' })],
    competencies: [createCompetency({ id: 'typescript' }), createCompetency({ id: 'testing' })],
    labs: [createLabExperiment({ id: 'L01' }), createLabExperiment({ id: 'L02', slug: 'two' })],
    sectors: [createSector({ id: 'forge' }), createSector({ id: 'helix', name: 'HELIX' })],
  });

  it('resolves links in the order the case lists them and skips unknown IDs', () => {
    const item = createCaseStudy({
      solutionIds: ['S02', 'S01', 'S09'],
      competencyIds: ['testing'],
      explore: { labIds: ['L02', 'L01'], sectorId: 'helix' },
    });

    const relations = getCaseRelations(bundle, item);

    expect(relations.solutions.map(({ id }) => id)).toEqual(['S02', 'S01']);
    expect(relations.competencies.map(({ id }) => id)).toEqual(['testing']);
    expect(relations.labs.map(({ id }) => id)).toEqual(['L02', 'L01']);
    expect(relations.sector?.name).toBe('HELIX');
  });

  it('leaves the sector undefined when the bundle lacks it', () => {
    const item = createCaseStudy({ explore: { labIds: [], sectorId: 'echo' } });
    expect(getCaseRelations(bundle, item).sector).toBeUndefined();
  });
});

describe('getNextLayer', () => {
  it('follows the reading order and stops after the last layer', () => {
    expect(getNextLayer(CaseLayer.BRIEF)).toBe(CaseLayer.ENGINEERING);
    expect(getNextLayer(CaseLayer.ENGINEERING)).toBe(CaseLayer.EXPLORE);
    expect(getNextLayer(CaseLayer.EXPLORE)).toBeUndefined();
  });
});

describe('getMissionUrl', () => {
  it('appends the mission route to the space entry point', () => {
    expect(getMissionUrl('/space/', 'G-01')).toBe('/space/mission/G-01');
    expect(getMissionUrl('https://example.com/space', 'H-02')).toBe(
      'https://example.com/space/mission/H-02',
    );
  });
});

function createEntry(id: string, status: LabEntryStatus): LabEntry {
  return { id, slug: id.toLowerCase(), title: id, summary: '', status };
}

describe('getCaseSandboxes', () => {
  const entries = [
    createEntry('L03', LabEntryStatus.DEMO),
    createEntry('L01', LabEntryStatus.DEMO),
    createEntry('G-02', LabEntryStatus.DEMO),
    createEntry('L10', LabEntryStatus.PLANNED),
  ];

  it('lists the case sandbox first, then working lab sandboxes in case order', () => {
    const item = createCaseStudy({
      id: 'G-02',
      explore: { labIds: ['L10', 'L01', 'L03'], sectorId: 'forge' },
    });
    expect(getCaseSandboxes(entries, item).map(({ id }) => id)).toEqual(['G-02', 'L01', 'L03']);
  });

  it('skips planned experiments', () => {
    const item = createCaseStudy({ id: 'G-04', explore: { labIds: ['L10'], sectorId: 'forge' } });
    expect(getCaseSandboxes(entries, item)).toEqual([]);
  });
});
