import type { Contact } from '@modules/content';

/** Контакт одного вида, суженный по `kind`. */
export type ContactOf<TKind extends Contact['kind']> = Extract<Contact, { kind: TKind }>;

/** Публичный профиль автора на внешнем сайте. */
export type ProfileLink = {
  href: string;
  label: string;
};
