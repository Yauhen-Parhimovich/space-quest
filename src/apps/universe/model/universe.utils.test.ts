import { describe, expect, it } from 'vitest';

import { createCaseStudy, createContentBundle, createSector } from '@modules/content/testing';
import type { Sector } from '@modules/content';

import { RouteName } from './universe.enums.ts';
import {
  buildProfessionalUrl,
  checkRouteName,
  getNavRouteName,
  getProfessionalPath,
  getRouteParam,
} from './universe.utils.ts';

// У игрового сектора нет раздела в Professional.
const echo: Sector = { id: 'echo', name: 'ECHO', topic: 'Signal', summary: 'Fixture summary' };

const content = createContentBundle({
  caseStudies: [createCaseStudy({ id: 'G-01', slug: 'complex-forms' })],
  sectors: [createSector({ id: 'helix', name: 'HELIX', professionalSection: 'expertise' }), echo],
});

describe('checkRouteName', () => {
  it('accepts only known route names', () => {
    expect(checkRouteName('sector')).toBe(true);
    expect(checkRouteName('pluto')).toBe(false);
    expect(checkRouteName(null)).toBe(false);
  });
});

describe('getRouteParam', () => {
  it('takes the first string of a param', () => {
    expect(getRouteParam('forge')).toBe('forge');
    expect(getRouteParam(['a', 'b'])).toBe('a');
    expect(getRouteParam(null)).toBe('');
  });
});

describe('getNavRouteName', () => {
  it('maps nested screens to their navigation item', () => {
    expect(getNavRouteName(RouteName.MISSION)).toBe(RouteName.GALAXY);
    expect(getNavRouteName(RouteName.STATION_CREATIVE)).toBe(RouteName.STATION);
    expect(getNavRouteName(RouteName.JOURNAL)).toBe(RouteName.JOURNAL);
    expect(getNavRouteName(RouteName.NOT_FOUND)).toBeUndefined();
  });
});

describe('getProfessionalPath', () => {
  it.each([
    [RouteName.SECTOR, 'helix', '/expertise'],
    [RouteName.SECTOR, 'echo', '/'],
    [RouteName.SECTOR, 'pluto', '/'],
    [RouteName.MISSION, 'G-01', '/projects/complex-forms'],
    [RouteName.MISSION, 'G-99', '/projects'],
    [RouteName.STATION_ENGINEERING, '', '/lab'],
    [RouteName.ARCHITECTURE, '', '/about'],
    [RouteName.TERMINAL, '', '/'],
    [RouteName.NOT_FOUND, '', '/'],
  ])('%s %s → %s', (name, id, expected) => {
    expect(getProfessionalPath({ name, id }, content)).toBe(expected);
  });
});

describe('buildProfessionalUrl', () => {
  it('adds a locale prefix only for non-default locales', () => {
    expect(buildProfessionalUrl('/', 'ru', '/projects')).toBe('/projects');
    expect(buildProfessionalUrl('/', 'ru', '/')).toBe('/');
    expect(buildProfessionalUrl('/', 'en', '/projects')).toBe('/en/projects');
    expect(buildProfessionalUrl('/', 'en', '/')).toBe('/en');
    expect(buildProfessionalUrl('https://example.com/', 'ru', '/lab')).toBe(
      'https://example.com/lab',
    );
  });
});
