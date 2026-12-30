import { describe, expect, it } from 'vitest';

import { CompetencyDepth } from '@modules/content';
import { createCompetency } from '@modules/content/testing';

import {
  findContact,
  getCompetencyLabels,
  getContactHref,
  getContactPrintText,
  getContactText,
  getProfileLinks,
  getResumePdfPath,
} from './profile.utils.ts';

describe('findContact', () => {
  const contacts = [
    { kind: 'email', value: 'me@example.com' },
    { kind: 'telegram', value: '@handle_me' },
  ] as const;

  it('finds a contact by kind', () => {
    expect(findContact(contacts, 'telegram')?.value).toBe('@handle_me');
  });

  it('returns undefined for a missing kind', () => {
    expect(findContact(contacts, 'link')).toBeUndefined();
  });
});

describe('getContactHref', () => {
  it('opens a mail client for an email', () => {
    expect(getContactHref({ kind: 'email', value: 'me@example.com' })).toBe(
      'mailto:me@example.com',
    );
  });

  it('opens Telegram without the @', () => {
    expect(getContactHref({ kind: 'telegram', value: '@handle_me' })).toBe(
      'https://t.me/handle_me',
    );
  });

  it('keeps a link as is', () => {
    expect(getContactHref({ kind: 'link', label: 'Site', value: 'https://example.com' })).toBe(
      'https://example.com',
    );
  });
});

describe('getContactText', () => {
  it('shows the address or handle, and the label of a link', () => {
    expect(getContactText({ kind: 'email', value: 'me@example.com' })).toBe('me@example.com');
    expect(getContactText({ kind: 'telegram', value: '@handle_me' })).toBe('@handle_me');
    expect(getContactText({ kind: 'link', label: 'Site', value: 'https://example.com' })).toBe(
      'Site',
    );
  });
});

describe('getContactPrintText', () => {
  it('prints a link as a readable address and keeps other contacts', () => {
    expect(
      getContactPrintText({ kind: 'link', label: 'Site', value: 'https://www.example.com/in/me/' }),
    ).toBe('example.com/in/me');
    expect(getContactPrintText({ kind: 'telegram', value: '@handle_me' })).toBe('@handle_me');
  });
});

describe('getProfileLinks', () => {
  it('keeps only public links in content order', () => {
    expect(
      getProfileLinks([
        { kind: 'link', label: 'B', value: 'https://b.example.com' },
        { kind: 'email', value: 'me@example.com' },
        { kind: 'link', label: 'A', value: 'https://a.example.com' },
      ]),
    ).toEqual([
      { label: 'B', href: 'https://b.example.com' },
      { label: 'A', href: 'https://a.example.com' },
    ]);
  });
});

describe('getCompetencyLabels', () => {
  it('keeps the requested depths in content order', () => {
    const competencies = [
      createCompetency({ id: 'a', label: 'A', depth: CompetencyDepth.CORE }),
      createCompetency({ id: 'b', label: 'B', depth: CompetencyDepth.GROWTH }),
      createCompetency({ id: 'c', label: 'C', depth: CompetencyDepth.WORKING }),
    ];

    expect(
      getCompetencyLabels(competencies, [CompetencyDepth.WORKING, CompetencyDepth.CORE]),
    ).toEqual(['A', 'C']);
  });
});

describe('getResumePdfPath', () => {
  it('picks the CV of the locale', () => {
    expect(getResumePdfPath('en')).toBe('/cv/yauhen-parhimovich-cv-en.pdf');
  });

  it('falls back to Russian', () => {
    expect(getResumePdfPath('de')).toBe('/cv/yauhen-parhimovich-cv-ru.pdf');
  });
});
