import { Locale } from '@modules/content';
import type { Competency, CompetencyDepth, Contact } from '@modules/content';

import { RESUME_PDF_PATHS } from './profile.constants.ts';
import type { ContactOf, ProfileLink } from './profile.types.ts';

const locales: readonly string[] = Object.values(Locale);

function checkLocale(value: string): value is Locale {
  return locales.includes(value);
}

/** Первый контакт вида, если он есть в профиле. */
export function findContact<TKind extends Contact['kind']>(
  contacts: readonly Contact[],
  kind: TKind,
): ContactOf<TKind> | undefined {
  return contacts.find((contact): contact is ContactOf<TKind> => contact.kind === kind);
}

/** Ссылка, открывающая контакт: почтовый клиент, Telegram или сама страница. */
export function getContactHref(contact: Contact): string {
  if (contact.kind === 'email') {
    return `mailto:${contact.value}`;
  }
  if (contact.kind === 'telegram') {
    return `https://t.me/${contact.value.slice(1)}`;
  }
  return contact.value;
}

/** Видимый текст контакта: адрес или ник, у ссылки — её подпись. */
export function getContactText(contact: Contact): string {
  return contact.kind === 'link' ? contact.label : contact.value;
}

/** Контакт для печати: у ссылки — читаемый адрес без протокола, `www` и последнего слэша. */
export function getContactPrintText(contact: Contact): string {
  return contact.kind === 'link'
    ? contact.value.replace(/^https:\/\/(?:www\.)?/u, '').replace(/\/$/u, '')
    : contact.value;
}

/** Публичные профили (GitHub, LinkedIn) в порядке контента. */
export function getProfileLinks(contacts: readonly Contact[]): ProfileLink[] {
  return contacts
    .filter((contact) => contact.kind === 'link')
    .map(({ label, value }) => ({ label, href: value }));
}

/** Подписи компетенций заданных глубин в порядке контента. */
export function getCompetencyLabels(
  competencies: readonly Competency[],
  depths: readonly CompetencyDepth[],
): string[] {
  return competencies.filter(({ depth }) => depths.includes(depth)).map(({ label }) => label);
}

/** Скачиваемое резюме локали; неизвестные локали откатываются к русскому. */
export function getResumePdfPath(locale: string): string {
  return RESUME_PDF_PATHS[checkLocale(locale) ? locale : Locale.RU];
}
