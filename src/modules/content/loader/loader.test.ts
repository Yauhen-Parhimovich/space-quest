import { describe, expect, it } from 'vitest'

import { Locale, PublicationStatus } from '../model'
import { checkIntegrity } from '../pipeline'

import { loadContentBundle } from './loader.ts'

const ids = (items: ReadonlyArray<{ id: string }>) => items.map(({ id }) => id)

describe('generated content', () => {
  it.each(Object.values(Locale))('loads the %s bundle', async (locale) => {
    const bundle = await loadContentBundle(locale)
    expect(bundle.locale).toBe(locale)
    expect(checkIntegrity(bundle)).toEqual([])
  })

  it('shares IDs and relations between locales', async () => {
    const [ru, en] = await Promise.all([loadContentBundle(Locale.Ru), loadContentBundle(Locale.En)])
    expect(ids(en.caseStudies)).toEqual(ids(ru.caseStudies))
    expect(ids(en.competencies)).toEqual(ids(ru.competencies))
    expect(en.caseStudies.map(({ solutionIds }) => solutionIds)).toEqual(
      ru.caseStudies.map(({ solutionIds }) => solutionIds),
    )
  })

  it('contains no private material', async () => {
    const serialized = JSON.stringify(await loadContentBundle(Locale.Ru))
    expect(serialized).not.toContain(PublicationStatus.VerifiedPrivate)
    expect(serialized).not.toMatch(/\bP-[A-Z]+\d*\b/u)
  })
})
