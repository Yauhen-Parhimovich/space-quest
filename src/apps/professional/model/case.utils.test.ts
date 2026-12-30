import { describe, expect, it } from 'vitest';

import {
  createCaseStudy,
  createCompetency,
  createContentBundle,
  createSolution,
} from '@modules/content/testing';
import { LabDemo } from '@modules/lab-demos';

import { CaseLayer } from './case.enums.ts';
import {
  getCaseBySlug,
  getCaseLayers,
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
  });

  it('resolves links in the order the case lists them and skips unknown IDs', () => {
    const item = createCaseStudy({
      solutionIds: ['S02', 'S01', 'S09'],
      competencyIds: ['testing'],
    });

    const relations = getCaseRelations(bundle, item);

    expect(relations.solutions.map(({ id }) => id)).toEqual(['S02', 'S01']);
    expect(relations.competencies.map(({ id }) => id)).toEqual(['testing']);
  });
});

describe('getCaseLayers', () => {
  it('offers the explore layer only when the case has a sandbox', () => {
    expect(getCaseLayers([createEntry('L01')])).toEqual([
      CaseLayer.BRIEF,
      CaseLayer.ENGINEERING,
      CaseLayer.EXPLORE,
    ]);
    expect(getCaseLayers([])).toEqual([CaseLayer.BRIEF, CaseLayer.ENGINEERING]);
  });
});

describe('getNextLayer', () => {
  it('follows the reading order and stops after the last layer', () => {
    const layers = getCaseLayers([createEntry('L01')]);

    expect(getNextLayer(layers, CaseLayer.BRIEF)).toBe(CaseLayer.ENGINEERING);
    expect(getNextLayer(layers, CaseLayer.ENGINEERING)).toBe(CaseLayer.EXPLORE);
    expect(getNextLayer(layers, CaseLayer.EXPLORE)).toBeUndefined();
  });

  it('ends on the engineering layer when there is nothing to explore', () => {
    expect(getNextLayer(getCaseLayers([]), CaseLayer.ENGINEERING)).toBeUndefined();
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

function createEntry(id: string): LabEntry {
  return {
    id,
    slug: id.toLowerCase(),
    title: id,
    summary: '',
    status: LabEntryStatus.DEMO,
    demo: LabDemo.CONTRACT_DRIFT,
  };
}

describe('getCaseSandboxes', () => {
  const entries = [createEntry('L03'), createEntry('L01'), createEntry('G-02')];

  it('lists the case sandbox first, then lab sandboxes in case order, skipping the rest', () => {
    const item = createCaseStudy({
      id: 'G-02',
      explore: { labIds: ['L10', 'L01', 'L03'], sectorId: 'forge' },
    });
    expect(getCaseSandboxes(entries, item).map(({ id }) => id)).toEqual(['G-02', 'L01', 'L03']);
  });

  it('is empty when no linked lab has a sandbox', () => {
    const item = createCaseStudy({ id: 'G-04', explore: { labIds: ['L10'], sectorId: 'forge' } });
    expect(getCaseSandboxes(entries, item)).toEqual([]);
  });
});
