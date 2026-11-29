import type { Contact } from '@modules/content';

/** Contact of one kind, narrowed by its `kind`. */
export type ContactOf<TKind extends Contact['kind']> = Extract<Contact, { kind: TKind }>;
