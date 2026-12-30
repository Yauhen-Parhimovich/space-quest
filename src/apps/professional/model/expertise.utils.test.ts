import { describe, expect, it } from 'vitest';

import {
  createCaseStudy,
  createCompetency,
  createContentBundle,
  createLabExperiment,
} from '@modules/content/testing';

import { buildExpertiseAreas, getExpertiseArea } from './expertise.utils.ts';

const bundle = createContentBundle({
  competencyAreas: [
    { id: 'architecture', label: 'Architecture' },
    { id: 'graphics', label: 'Graphics' },
    { id: 'languages', label: 'Languages' },
  ],
  competencies: [
    createCompetency({ id: 'typescript', area: 'languages' }),
    createCompetency({ id: 'data-modeling', area: 'architecture' }),
    createCompetency({ id: 'modularity', area: 'architecture' }),
  ],
  caseStudies: [
    createCaseStudy({ id: 'G-01', slug: 'one', competencyIds: ['modularity'] }),
    createCaseStudy({ id: 'G-02', slug: 'two', competencyIds: ['typescript'] }),
    createCaseStudy({ id: 'G-03', slug: 'three', competencyIds: ['data-modeling', 'modularity'] }),
  ],
  labs: [
    createLabExperiment({ id: 'L01', slug: 'lab-one', competencyIds: ['typescript'] }),
    createLabExperiment({
      id: 'L02',
      slug: 'lab-two',
      competencyIds: ['typescript', 'modularity'],
      publication: { status: 'planned', demo: 'synthetic' },
    }),
  ],
});

describe('buildExpertiseAreas', () => {
  const areas = buildExpertiseAreas(bundle);

  it('keeps the area order and skips areas without skills', () => {
    expect(areas.map(({ area }) => area.id)).toEqual(['architecture', 'languages']);
  });

  it('links every skill to the cases that list it', () => {
    const [architecture] = areas;

    expect(
      architecture?.skills.map(({ competency, cases }) => [
        competency.id,
        cases.map(({ id }) => id),
      ]),
    ).toEqual([
      ['data-modeling', ['G-03']],
      ['modularity', ['G-01', 'G-03']],
    ]);
  });

  it('lists published sandboxes of a skill apart from its cases', () => {
    const [architecture, languages] = areas;

    expect(languages?.skills[0]?.labs.map(({ id }) => id)).toEqual(['L01']);
    expect(architecture?.skills.flatMap(({ labs }) => labs)).toEqual([]);
  });

  it('collects the unique cases of an area in case order', () => {
    expect(areas[0]?.cases.map(({ id }) => id)).toEqual(['G-01', 'G-03']);
  });
});

describe('getExpertiseArea', () => {
  const areas = buildExpertiseAreas(bundle);

  it('finds an area by id', () => {
    expect(getExpertiseArea(areas, 'languages')?.area.id).toBe('languages');
  });

  it('falls back to the first area', () => {
    expect(getExpertiseArea(areas, 'unknown')?.area.id).toBe('architecture');
  });
});
