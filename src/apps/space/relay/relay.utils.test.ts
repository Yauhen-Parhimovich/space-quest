import { describe, expect, it } from 'vitest';

import type { Contact } from '@modules/content';

import { RelayChannel } from './relay.enums.ts';
import {
  checkRelayChannel,
  findChannelContact,
  getContactHref,
  getRelayChannels,
} from './relay.utils.ts';

const email: Contact = { kind: 'email', value: 'me@example.com' };
const telegram: Contact = { kind: 'telegram', value: '@handle_me' };

describe('getRelayChannels', () => {
  it('lists published contacts in station order and always the resume', () => {
    expect(getRelayChannels([telegram, email])).toEqual([
      RelayChannel.EMAIL,
      RelayChannel.TELEGRAM,
      RelayChannel.RESUME,
    ]);
  });

  it('skips a channel the profile does not publish', () => {
    expect(getRelayChannels([email])).toEqual([RelayChannel.EMAIL, RelayChannel.RESUME]);
  });
});

describe('findChannelContact', () => {
  it('finds the contact of a channel and none for the resume', () => {
    expect(findChannelContact([email, telegram], RelayChannel.TELEGRAM)).toBe(telegram);
    expect(findChannelContact([email, telegram], RelayChannel.RESUME)).toBeUndefined();
  });
});

describe('getContactHref', () => {
  it('opens mail, Telegram or the link itself', () => {
    expect(getContactHref(email)).toBe('mailto:me@example.com');
    expect(getContactHref(telegram)).toBe('https://t.me/handle_me');
    expect(getContactHref({ kind: 'link', label: 'Site', value: 'https://example.com' })).toBe(
      'https://example.com',
    );
  });
});

describe('checkRelayChannel', () => {
  it('accepts only known channels', () => {
    expect(checkRelayChannel('email')).toBe(true);
    expect(checkRelayChannel('fax')).toBe(false);
  });
});
