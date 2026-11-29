import { Locale } from '@modules/content';
import type { Competency, CompetencyDepth, Contact } from '@modules/content';

import { RESUME_PDF_PATHS } from './profile.constants.ts';
import type { ContactOf } from './profile.types.ts';

const locales: readonly string[] = Object.values(Locale);

function checkLocale(value: string): value is Locale {
  return locales.includes(value);
}

/** First contact of a kind, if the profile has one. */
export function findContact<TKind extends Contact['kind']>(
  contacts: readonly Contact[],
  kind: TKind,
): ContactOf<TKind> | undefined {
  return contacts.find((contact): contact is ContactOf<TKind> => contact.kind === kind);
}

/** Link that opens a contact: a mail client, Telegram or the page itself. */
export function getContactHref(contact: Contact): string {
  if (contact.kind === 'email') {
    return `mailto:${contact.value}`;
  }
  if (contact.kind === 'telegram') {
    return `https://t.me/${contact.value.slice(1)}`;
  }
  return contact.value;
}

/** Labels of the competencies of the given depths, in content order. */
export function getCompetencyLabels(
  competencies: readonly Competency[],
  depths: readonly CompetencyDepth[],
): string[] {
  return competencies.filter(({ depth }) => depths.includes(depth)).map(({ label }) => label);
}

/** Downloadable CV of a locale; unknown locales fall back to Russian. */
export function getResumePdfPath(locale: string): string {
  return RESUME_PDF_PATHS[checkLocale(locale) ? locale : Locale.RU];
}
