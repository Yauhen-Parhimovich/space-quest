import { describe, expect, it } from 'vitest';

import {
  CURRENCIES,
  MAPPER_EXPECTATIONS,
  MAPPER_NORMALIZED,
  MAPPER_PAYLOADS,
  OfferStatus,
  PayloadVariant,
} from '../model';
import { checkExpectation, checkRoundTrip } from './check.utils.ts';
import { diffValues } from './diff.utils.ts';
import { createNaiveOfferMapper, createOfferMapper } from './mapper.utils.ts';

const mapper = createOfferMapper(CURRENCIES);
const naive = createNaiveOfferMapper();

function runRoundTrip(target: typeof mapper, variant: PayloadVariant) {
  const payload = MAPPER_PAYLOADS[variant];
  const result = target.toForm(payload);
  if (!result.ok) {
    throw new Error(`${variant} is expected to map`);
  }
  return checkRoundTrip(payload, target.toDto(result.value), MAPPER_NORMALIZED[variant]);
}

const mappedVariants = Object.values(PayloadVariant).filter(
  (variant) => variant !== PayloadVariant.UNKNOWN_STATUS,
);

describe('createOfferMapper', () => {
  it.each(mappedVariants)('maps the %s payload to its fixture and back', (variant) => {
    const result = mapper.toForm(MAPPER_PAYLOADS[variant]);
    expect(checkExpectation(result, MAPPER_EXPECTATIONS[variant]).passed).toBe(true);
    expect(runRoundTrip(mapper, variant).passed).toBe(true);
  });

  it('returns the canonical DTO unchanged', () => {
    const payload = MAPPER_PAYLOADS[PayloadVariant.CANONICAL];
    const result = mapper.toForm(payload);
    expect(result.ok && mapper.toDto(result.value)).toEqual(payload);
  });

  it('normalizes title, time zone and tags', () => {
    const result = mapper.toForm(MAPPER_PAYLOADS[PayloadVariant.MESSY]);
    expect(result).toMatchObject({
      ok: true,
      value: {
        title: 'Spring bundle',
        startsAt: '2026-03-01T00:00:00Z',
        tags: ['bundle', 'spring'],
      },
    });
  });

  it.each([
    ['status', { status: 'ARCHIVED' }],
    ['price.currency', { price: { amount_minor: 1, currency: 'XXX' } }],
    ['period.starts_at', { period: { starts_at: 'soon', ends_at: null } }],
    ['period.ends_at', { period: { starts_at: '2026-03-01T00:00:00Z', ends_at: 'later' } }],
  ])('rejects an invalid %s with a typed error', (path, patch) => {
    const result = mapper.toForm({ ...MAPPER_PAYLOADS[PayloadVariant.CANONICAL], ...patch });
    expect(result).toMatchObject({ ok: false, error: { path } });
  });

  it('rounds money on the way back', () => {
    const result = mapper.toForm(MAPPER_PAYLOADS[PayloadVariant.FLOAT_PRICE]);
    expect(result.ok && mapper.toDto(result.value).price.amount_minor).toBe(1999);
  });
});

describe('createNaiveOfferMapper', () => {
  it('breaks the round-trip on a float price', () => {
    expect(runRoundTrip(naive, PayloadVariant.FLOAT_PRICE)).toMatchObject({
      passed: false,
      diffs: [{ path: 'price.amount_minor', expected: '1999', received: '1998.9999999999998' }],
    });
  });

  it('round-trips a wrong currency scale that only the fixture catches', () => {
    const variant = PayloadVariant.ZERO_DECIMALS;
    expect(runRoundTrip(naive, variant).passed).toBe(true);
    expect(
      checkExpectation(naive.toForm(MAPPER_PAYLOADS[variant]), MAPPER_EXPECTATIONS[variant]).diffs,
    ).toEqual([{ path: 'price.amount', expected: '1500', received: '15' }]);
  });

  it('silently turns an unknown status into a draft', () => {
    const result = naive.toForm(MAPPER_PAYLOADS[PayloadVariant.UNKNOWN_STATUS]);
    expect(result).toMatchObject({ ok: true, value: { status: OfferStatus.DRAFT } });
    expect(checkExpectation(result, { errorPath: 'status' }).passed).toBe(false);
  });
});

describe('checkRoundTrip', () => {
  it('allows changes only under normalized paths', () => {
    const payload = MAPPER_PAYLOADS[PayloadVariant.CANONICAL];
    const dtoOut = { ...payload, title: 'Other', tags: ['x'] };
    expect(checkRoundTrip(payload, dtoOut, ['tags']).diffs.map(({ path }) => path)).toEqual([
      'title',
    ]);
  });
});

describe('diffValues', () => {
  it('compares leaves by path, including array items and missing keys', () => {
    expect(diffValues({ a: [1, 2], b: { c: null } }, { a: [1], b: { c: null }, d: true })).toEqual([
      { path: 'a[1]', expected: '2', received: '—' },
      { path: 'd', expected: '—', received: 'true' },
    ]);
  });
});
