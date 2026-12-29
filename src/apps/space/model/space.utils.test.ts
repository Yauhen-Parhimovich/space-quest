import { describe, expect, it } from 'vitest';

import {
  createCaseStudy,
  createContentBundle,
  createLabExperiment,
  createSector,
} from '@modules/content/testing';
import type { Sector } from '@modules/content';

import { RouteName } from './space.enums.ts';
import {
  buildProfessionalUrl,
  checkRouteName,
  findLabDemo,
  findPlayableLab,
  getBayPath,
  getCenteredScrollLeft,
  getLabPath,
  getNavRouteName,
  getPlayableLabs,
  getPluralForm,
  getProfessionalPath,
  getRouteParam,
  getScrollEdges,
} from './space.utils.ts';

// У игрового сектора нет раздела в Professional.
const echo: Sector = {
  id: 'echo',
  name: 'ECHO',
  topic: 'Signal',
  subtitle: 'Game system',
  summary: 'Fixture summary',
};

const content = createContentBundle({
  caseStudies: [createCaseStudy({ id: 'G-01', slug: 'complex-forms' })],
  labs: [
    createLabExperiment({ id: 'L01', slug: 'contract-drift' }),
    // Песочница есть, но эксперимент запланирован — в Space его нет.
    createLabExperiment({
      id: 'L02',
      slug: 'planned-sandbox',
      publication: { status: 'planned', demo: 'synthetic' },
    }),
    // Опубликован, но без песочницы.
    createLabExperiment({ id: 'L05', slug: 'no-sandbox' }),
  ],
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
    [RouteName.STATION_LAB, 'L01', '/lab/contract-drift'],
    [RouteName.STATION_LAB, 'L99', '/lab'],
    [RouteName.STATION_LAB, 'L02', '/lab'],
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

describe('lab helpers', () => {
  it('finds the sandbox by the experiment ID', () => {
    expect(findLabDemo('L01')).toBe('contract-drift');
    expect(findLabDemo('L05')).toBeUndefined();
  });

  it('keeps only published experiments with a sandbox', () => {
    expect(getPlayableLabs(content).map((lab) => lab.id)).toEqual(['L01']);
    expect(getPlayableLabs(content, 'engineering').map((lab) => lab.id)).toEqual(['L01']);
    expect(getPlayableLabs(content, 'creative')).toEqual([]);
    expect(findPlayableLab(content, 'L01')?.slug).toBe('contract-drift');
    expect(findPlayableLab(content, 'L02')).toBeUndefined();
    expect(findPlayableLab(content, 'L05')).toBeUndefined();
  });

  it('builds station paths', () => {
    expect(getLabPath('L01')).toBe('/station/lab/L01');
    expect(getBayPath('creative')).toBe('/station/creative');
    expect(getBayPath('engineering')).toBe('/station/engineering');
  });
});

describe('getPluralForm', () => {
  const ru = { one: 'песочница', few: 'песочницы', many: 'песочниц', other: 'песочницы' };

  it('picks the Russian form by the count', () => {
    expect([1, 3, 6, 21].map((count) => getPluralForm('ru', count, ru))).toEqual([
      'песочница',
      'песочницы',
      'песочниц',
      'песочница',
    ]);
  });

  it('falls back to other for a missing form', () => {
    expect(getPluralForm('en', 2, { one: 'sandbox', other: 'sandboxes' })).toBe('sandboxes');
    expect(getPluralForm('ru', 5, { other: 'песочницы' })).toBe('песочницы');
  });
});

describe('getScrollEdges', () => {
  it('reports no hidden edge when the strip fits', () => {
    expect(getScrollEdges({ scrollLeft: 0, scrollWidth: 360, clientWidth: 360 })).toEqual({
      start: false,
      end: false,
    });
  });

  it('reports the hidden side at the start, middle and end of the scroll', () => {
    const box = { scrollWidth: 420, clientWidth: 360 };
    expect(getScrollEdges({ ...box, scrollLeft: 0 })).toEqual({ start: false, end: true });
    expect(getScrollEdges({ ...box, scrollLeft: 30 })).toEqual({ start: true, end: true });
    expect(getScrollEdges({ ...box, scrollLeft: 59.5 })).toEqual({ start: true, end: false });
  });
});

describe('getCenteredScrollLeft', () => {
  const box = { scrollLeft: 0, scrollWidth: 420, clientWidth: 360 };

  it('centers an item in the middle of the strip', () => {
    expect(getCenteredScrollLeft(box, 200, 60)).toBe(50);
  });

  it('clamps to the scroll range at both ends', () => {
    expect(getCenteredScrollLeft(box, 0, 60)).toBe(0);
    expect(getCenteredScrollLeft(box, 360, 60)).toBe(60);
  });

  it('does not scroll a strip without overflow', () => {
    expect(getCenteredScrollLeft({ ...box, scrollWidth: 360 }, 300, 60)).toBe(0);
  });
});
