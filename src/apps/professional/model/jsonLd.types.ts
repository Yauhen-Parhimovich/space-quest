import type { Locale } from '@modules/content';

/** Где и на каком языке опубликована страница, для которой строится разметка. */
export type JsonLdPage = {
  /** Абсолютный адрес главной активной локали. */
  homeUrl: string;
  locale: Locale;
  /** Абсолютный адрес самой страницы. */
  url: string;
};

/** Узел schema.org `Person`. */
export type PersonJsonLd = {
  '@id': string;
  '@type': 'Person';
  description?: string;
  jobTitle: string;
  name: string;
  sameAs?: string[];
  url: string;
};

/** Документ schema.org `ProfilePage`: страница об авторе. */
export type ProfilePageJsonLd = {
  '@context': 'https://schema.org';
  '@type': 'ProfilePage';
  inLanguage: Locale;
  mainEntity: PersonJsonLd;
  url: string;
};

/** Документ schema.org `CreativeWork`: страница проекта. */
export type CreativeWorkJsonLd = {
  '@context': 'https://schema.org';
  '@type': 'CreativeWork';
  author: PersonJsonLd;
  description: string;
  headline: string;
  inLanguage: Locale;
  keywords: string[];
  name: string;
  url: string;
};

export type JsonLdDocument = CreativeWorkJsonLd | ProfilePageJsonLd;
