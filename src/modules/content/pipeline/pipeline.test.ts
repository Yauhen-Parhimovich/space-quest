import { describe, expect, it } from 'vitest';

import { BuildMode, DemoKind, Locale, PublicationStatus, SectorId } from '../model';
import {
  createCaseStudy,
  createContentBundle,
  createExperience,
  createLabExperiment,
  createSector,
} from '../testing';
import { ContentValidationError } from '../validation';
import { buildContentBundle } from './build.utils.ts';
import { checkPublication, hasContentTodo } from './gating.utils.ts';
import { checkIntegrity } from './integrity.utils.ts';
import { CONTENT_TODO_MARKER } from './pipeline.constants.ts';

const allSectors = Object.values(SectorId).map((id) => createSector({ id }));
function getMessages(issues: ReadonlyArray<{ message: string }>): string[] {
  return issues.map(({ message }) => message);
}

describe('checkIntegrity', () => {
  it('accepts a consistent bundle', () => {
    expect(checkIntegrity(createContentBundle({ sectors: allSectors }))).toEqual([]);
  });

  it('reports dangling references and missing sectors', () => {
    const bundle = createContentBundle({
      experiences: [createExperience({ caseIds: ['G-09'] })],
      caseStudies: [
        createCaseStudy({
          competencyIds: ['missing-skill'],
          related: [{ kind: 'internal', label: 'x', target: { type: 'solution', id: 'S22' } }],
        }),
      ],
    });
    expect(getMessages(checkIntegrity(bundle))).toEqual([
      'Unknown case "G-09" referenced by fixture-experience',
      'Unknown competency "missing-skill" referenced by G-01',
      'Unknown solution "S22" referenced by G-01',
      ...Object.values(SectorId)
        .filter((id) => id !== SectorId.FORGE)
        .map((id) => `Sector "${id}" is not described`),
    ]);
  });

  it('reports duplicate IDs and slugs', () => {
    const bundle = createContentBundle({
      caseStudies: [createCaseStudy(), createCaseStudy()],
      sectors: allSectors,
    });
    expect(checkIntegrity(bundle)).toEqual([
      { path: 'caseStudies.1.id', message: 'Duplicate id "G-01"' },
      { path: 'caseStudies.1.slug', message: 'Duplicate slug "fixture-case"' },
    ]);
  });

  it('rejects demo "none" for a case with an implemented lab', () => {
    const noDemo = { status: PublicationStatus.APPROVED_PUBLIC, demo: DemoKind.NONE };
    const bundle = createContentBundle({
      caseStudies: [createCaseStudy({ publication: noDemo })],
      sectors: allSectors,
    });
    expect(checkIntegrity(bundle)).toEqual([
      {
        path: 'caseStudies.0.publication.demo',
        message: 'G-01 has demo "none" but its lab L01 is implemented',
      },
    ]);
  });

  it('allows demo "none" while every lab of the case is planned', () => {
    const planned = { status: PublicationStatus.PLANNED, demo: DemoKind.SYNTHETIC };
    const noDemo = { status: PublicationStatus.APPROVED_PUBLIC, demo: DemoKind.NONE };
    const bundle = createContentBundle({
      caseStudies: [createCaseStudy({ publication: noDemo })],
      labs: [createLabExperiment({ publication: planned })],
      sectors: allSectors,
    });
    expect(checkIntegrity(bundle)).toEqual([]);
  });

  it('rejects a brief problem that repeats the summary', () => {
    const brief = { problem: 'Fixture summary', decision: 'x', outcome: 'y' };
    const bundle = createContentBundle({
      caseStudies: [createCaseStudy({ brief })],
      sectors: allSectors,
    });
    expect(getMessages(checkIntegrity(bundle))).toEqual([
      'G-01 repeats its summary in brief.problem',
    ]);
  });
});

describe('checkPublication', () => {
  const pending = createContentBundle({
    caseStudies: [createCaseStudy({ summary: `Pending ${CONTENT_TODO_MARKER}` })],
  });

  it('lets TODO(content) through in dev and blocks it in release', () => {
    expect(hasContentTodo(pending.caseStudies[0]?.summary ?? '')).toBe(true);
    expect(checkPublication(pending, BuildMode.DEV)).toEqual([]);
    expect(checkPublication(pending, BuildMode.RELEASE)).toEqual([
      { path: 'caseStudies.0.summary', message: 'Unresolved TODO(content) in a release build' },
    ]);
  });

  it('rejects verified-private material in every mode', () => {
    const bundle = createContentBundle({
      caseStudies: [
        createCaseStudy({
          engineering: {
            contribution: { role: 'Role', boundaries: ['Boundary'] },
            context: 'Context',
            tradeoffs: [],
            claims: [{ statement: 'Claim', status: PublicationStatus.VERIFIED_PRIVATE }],
          },
        }),
      ],
    });
    expect(checkPublication(bundle, BuildMode.DEV).map(({ path }) => path)).toEqual([
      'caseStudies.0.engineering.claims.0.status',
    ]);
  });
});

describe('buildContentBundle', () => {
  const { locale: _locale, ...source } = createContentBundle({ sectors: allSectors });

  it('builds a bundle for the requested locale', () => {
    expect(buildContentBundle(source, Locale.EN, BuildMode.RELEASE).locale).toBe(Locale.EN);
  });

  it('names the entity in integrity issues', () => {
    const broken = { ...source, caseStudies: [createCaseStudy({ solutionIds: ['S09'] })] };
    expect(() => buildContentBundle(broken, Locale.RU, BuildMode.DEV)).toThrow(
      expect.objectContaining({
        issues: [
          {
            path: 'caseStudies[G-01].solutionIds.0',
            message: 'Unknown solution "S09" referenced by G-01',
          },
        ],
      }),
    );
  });

  it('fails on structural errors before integrity checks', () => {
    expect(() =>
      buildContentBundle({ ...source, sectors: 'none' }, Locale.RU, BuildMode.DEV),
    ).toThrow(ContentValidationError);
  });
});
