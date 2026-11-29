import { describe, expect, it } from 'vitest';

import { Section } from './shell.enums.ts';
import { getSectionFromRouteName, getSectionPath } from './shell.utils.ts';

describe('getSectionPath', () => {
  it('maps home to the root and other sections to their segment', () => {
    expect(getSectionPath(Section.HOME)).toBe('/');
    expect(getSectionPath(Section.PROJECTS)).toBe('/projects');
  });
});

describe('getSectionFromRouteName', () => {
  it('resolves the index route to home', () => {
    expect(getSectionFromRouteName('index')).toBe(Section.HOME);
  });

  it('resolves nested routes to their top-level section', () => {
    expect(getSectionFromRouteName('projects')).toBe(Section.PROJECTS);
    expect(getSectionFromRouteName('projects-slug')).toBe(Section.PROJECTS);
  });

  it('returns undefined for unknown or missing routes', () => {
    expect(getSectionFromRouteName('universe')).toBeUndefined();
    expect(getSectionFromRouteName()).toBeUndefined();
  });
});
