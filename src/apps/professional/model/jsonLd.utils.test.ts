import { describe, expect, it } from 'vitest';

import { Locale } from '@modules/content';
import { createCaseStudy, createProfile } from '@modules/content/testing';

import { buildCaseJsonLd, buildProfilePageJsonLd } from './jsonLd.utils.ts';

const page = {
  homeUrl: 'https://example.com/en',
  url: 'https://example.com/en/about',
  locale: Locale.EN,
};

describe('buildProfilePageJsonLd', () => {
  it('describes the author with public profiles only', () => {
    const profile = createProfile({
      contacts: [
        { kind: 'email', value: 'fixture@example.com' },
        { kind: 'link', label: 'GitHub', value: 'https://github.com/fixture' },
      ],
    });

    expect(buildProfilePageJsonLd(profile, page)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: 'https://example.com/en/about',
      inLanguage: 'en',
      mainEntity: {
        '@type': 'Person',
        '@id': 'https://example.com/#person',
        name: 'Fixture Name',
        jobTitle: 'Fixture role',
        description: 'Fixture headline',
        url: 'https://example.com/en',
        sameAs: ['https://github.com/fixture'],
      },
    });
  });

  it('omits sameAs without public profiles', () => {
    expect(buildProfilePageJsonLd(createProfile(), page).mainEntity).not.toHaveProperty('sameAs');
  });
});

describe('buildCaseJsonLd', () => {
  it('describes the project and refers to the same author', () => {
    const url = 'https://example.com/en/projects/fixture-case';
    const profile = createProfile();
    const jsonLd = buildCaseJsonLd(createCaseStudy(), profile, { ...page, url });

    expect(jsonLd).toMatchObject({
      '@type': 'CreativeWork',
      url,
      name: 'Fixture case',
      headline: 'Fixture title',
      description: 'Fixture summary',
      keywords: ['TypeScript'],
    });
    expect(jsonLd.author['@id']).toBe(buildProfilePageJsonLd(profile, page).mainEntity['@id']);
  });

  it('does not invent dates', () => {
    const jsonLd = buildCaseJsonLd(createCaseStudy(), createProfile(), page);

    expect(Object.keys(jsonLd).filter((key) => key.startsWith('date'))).toEqual([]);
  });
});
