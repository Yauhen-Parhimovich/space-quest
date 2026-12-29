import type { CaseStudy, Profile } from '@modules/content';

import { getProfileLinks } from './profile.utils.ts';
import type {
  CreativeWorkJsonLd,
  JsonLdPage,
  PersonJsonLd,
  ProfilePageJsonLd,
} from './jsonLd.types.ts';

const schemaContext = 'https://schema.org';

/** Автор: `@id` один на обе локали, чтобы поисковик видел одного человека, а не двух. */
function buildPerson(profile: Profile, homeUrl: string): PersonJsonLd {
  return {
    '@type': 'Person',
    '@id': new URL('/#person', homeUrl).href,
    name: profile.name,
    jobTitle: profile.role,
    url: homeUrl,
  };
}

/** Разметка страницы об авторе; `sameAs` — только публичные профили из контента. */
export function buildProfilePageJsonLd(profile: Profile, page: JsonLdPage): ProfilePageJsonLd {
  const sameAs = getProfileLinks(profile.contacts).map(({ href }) => href);

  return {
    '@context': schemaContext,
    '@type': 'ProfilePage',
    url: page.url,
    inLanguage: page.locale,
    mainEntity: {
      ...buildPerson(profile, page.homeUrl),
      description: profile.headline,
      ...(sameAs.length > 0 && { sameAs }),
    },
  };
}

/**
 * Разметка страницы проекта. `CreativeWork`, а не `Article`: у статьи ждут дату публикации,
 * а в контенте её нет.
 */
export function buildCaseJsonLd(
  item: CaseStudy,
  profile: Profile,
  page: JsonLdPage,
): CreativeWorkJsonLd {
  return {
    '@context': schemaContext,
    '@type': 'CreativeWork',
    url: page.url,
    inLanguage: page.locale,
    name: item.label,
    headline: item.title,
    description: item.summary,
    keywords: [...item.stack],
    author: buildPerson(profile, page.homeUrl),
  };
}
