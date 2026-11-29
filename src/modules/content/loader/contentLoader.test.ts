import { describe, expect, it } from 'vitest';

import { Locale, PublicationStatus } from '../model';
import { checkIntegrity } from '../pipeline';
import { loadContentBundle } from './contentLoader.ts';

function getIds(items: ReadonlyArray<{ id: string }>): string[] {
  return items.map(({ id }) => id);
}

describe('generated content', () => {
  it.each(Object.values(Locale))('loads the %s bundle', async (locale) => {
    const bundle = await loadContentBundle(locale);
    expect(bundle.locale).toBe(locale);
    expect(checkIntegrity(bundle)).toEqual([]);
  });

  it('shares IDs and relations between locales', async () => {
    const [ru, en] = await Promise.all([
      loadContentBundle(Locale.RU),
      loadContentBundle(Locale.EN),
    ]);
    expect(getIds(en.caseStudies)).toEqual(getIds(ru.caseStudies));
    expect(getIds(en.competencies)).toEqual(getIds(ru.competencies));
    expect(en.caseStudies.map(({ solutionIds }) => solutionIds)).toEqual(
      ru.caseStudies.map(({ solutionIds }) => solutionIds),
    );
  });

  it('contains no private material', async () => {
    const serialized = JSON.stringify(await loadContentBundle(Locale.RU));
    expect(serialized).not.toContain(PublicationStatus.VERIFIED_PRIVATE);
    expect(serialized).not.toMatch(/\bP-[A-Z]+\d*\b/u);
  });
});
