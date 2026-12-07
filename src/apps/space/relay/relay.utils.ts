import type { Contact } from '@modules/content';

import { RelayChannel } from './relay.enums.ts';

const channels: readonly string[] = Object.values(RelayChannel);

export function checkRelayChannel(value: string): value is RelayChannel {
  return channels.includes(value);
}

/**
 * Каналы RELAY в порядке точек станции: Email и Telegram — только если они опубликованы в
 * профиле, резюме — всегда (страница Professional).
 */
export function getRelayChannels(contacts: readonly Contact[]): RelayChannel[] {
  const kinds = new Set<string>(contacts.map((contact) => contact.kind));
  const published = [RelayChannel.EMAIL, RelayChannel.TELEGRAM].filter((kind) => kinds.has(kind));
  return [...published, RelayChannel.RESUME];
}

/** Контакт профиля, который ведёт канал; у резюме его нет. */
export function findChannelContact(
  contacts: readonly Contact[],
  channel: RelayChannel,
): Contact | undefined {
  return contacts.find((contact) => contact.kind === channel);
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
