import { describe, expect, it } from 'vitest'

import { BuildMode, Locale, PublicationStatus, SectorId } from '../model'
import { createCaseStudy, createContentBundle, createExperience, createSector } from '../testing'
import { ContentValidationError } from '../validation'

import { buildContentBundle } from './build.ts'
import { checkPublication, CONTENT_TODO_MARKER, hasContentTodo } from './gating.ts'
import { checkIntegrity } from './integrity.ts'

const allSectors = Object.values(SectorId).map((id) => createSector({ id }))
const messages = (issues: ReadonlyArray<{ message: string }>) =>
  issues.map(({ message }) => message)

describe('checkIntegrity', () => {
  it('accepts a consistent bundle', () => {
    expect(checkIntegrity(createContentBundle({ sectors: allSectors }))).toEqual([])
  })

  it('reports dangling references and missing sectors', () => {
    const bundle = createContentBundle({
      experiences: [createExperience({ caseIds: ['G-09'] })],
      caseStudies: [
        createCaseStudy({
          competencyIds: ['missing-skill'],
          related: [{ kind: 'internal', label: 'x', target: { type: 'solution', id: 'S22' } }],
        }),
      ],
    })
    expect(messages(checkIntegrity(bundle))).toEqual([
      'Unknown case "G-09" referenced by fixture-experience',
      'Unknown competency "missing-skill" referenced by G-01',
      'Unknown solution "S22" referenced by G-01',
      ...Object.values(SectorId)
        .filter((id) => id !== SectorId.Forge)
        .map((id) => `Sector "${id}" is not described`),
    ])
  })

  it('reports duplicate IDs and slugs', () => {
    const bundle = createContentBundle({
      caseStudies: [createCaseStudy(), createCaseStudy()],
      sectors: allSectors,
    })
    expect(checkIntegrity(bundle)).toEqual([
      { path: 'caseStudies.1.id', message: 'Duplicate id "G-01"' },
      { path: 'caseStudies.1.slug', message: 'Duplicate slug "fixture-case"' },
    ])
  })
})

describe('checkPublication', () => {
  const pending = createContentBundle({
    caseStudies: [createCaseStudy({ summary: `Pending ${CONTENT_TODO_MARKER}` })],
  })

  it('lets TODO(content) through in dev and blocks it in release', () => {
    expect(hasContentTodo(pending.caseStudies[0]?.summary ?? '')).toBe(true)
    expect(checkPublication(pending, BuildMode.Dev)).toEqual([])
    expect(checkPublication(pending, BuildMode.Release)).toEqual([
      { path: 'caseStudies.0.summary', message: 'Unresolved TODO(content) in a release build' },
    ])
  })

  it('rejects verified-private material in every mode', () => {
    const bundle = createContentBundle({
      caseStudies: [
        createCaseStudy({
          engineering: {
            context: 'Context',
            tradeoffs: [],
            claims: [{ statement: 'Claim', status: PublicationStatus.VerifiedPrivate }],
          },
        }),
      ],
    })
    expect(checkPublication(bundle, BuildMode.Dev).map(({ path }) => path)).toEqual([
      'caseStudies.0.engineering.claims.0.status',
    ])
  })
})

describe('buildContentBundle', () => {
  const { locale: _locale, ...source } = createContentBundle({ sectors: allSectors })

  it('builds a bundle for the requested locale', () => {
    expect(buildContentBundle(source, Locale.En, BuildMode.Release).locale).toBe(Locale.En)
  })

  it('names the entity in integrity issues', () => {
    const broken = { ...source, caseStudies: [createCaseStudy({ solutionIds: ['S09'] })] }
    expect(() => buildContentBundle(broken, Locale.Ru, BuildMode.Dev)).toThrow(
      expect.objectContaining({
        issues: [
          {
            path: 'caseStudies[G-01].solutionIds.0',
            message: 'Unknown solution "S09" referenced by G-01',
          },
        ],
      }),
    )
  })

  it('fails on structural errors before integrity checks', () => {
    expect(() =>
      buildContentBundle({ ...source, sectors: 'none' }, Locale.Ru, BuildMode.Dev),
    ).toThrow(ContentValidationError)
  })
})
