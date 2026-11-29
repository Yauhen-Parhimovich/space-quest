import type { ExperimentPresentation } from '@modules/lab';

import type { MapperPreviewLabels } from '../components';
import type { MapperTexts } from '../model';

/** Английские тексты эксперимента для тестов и Storybook. */
export function createMapperTexts(): MapperTexts {
  return {
    fields: {
      variant: { label: 'API response' },
      naive: { label: 'Naive mapper', hint: '×100 for money, no dictionary, no normalization' },
    },
    variants: {
      canonical: 'Canonical',
      'open-period': 'Open period',
      messy: 'Messy input',
      'float-price': 'Price 19.99',
      'zero-decimals': 'Currency without decimals',
      'unknown-status': 'Unknown status',
    },
    fixtures: {
      canonical: { label: 'Canonical' },
      messy: { label: 'Normalization', description: 'Spaces, duplicates and a time zone.' },
      float: { label: 'Float error', description: 'Round-trip catches ×100 without rounding.' },
      yen: { label: 'Wrong scale', description: 'Round-trip passes, the fixture does not.' },
      'unknown-status': {
        label: 'Unknown status',
        description: 'A typed error instead of a silent fallback.',
      },
    },
    checks: {
      expectation: 'The result differs from the fixture',
      'round-trip': 'DTO → form → DTO loses data',
    },
  };
}

export function createMapperPreviewLabels(): MapperPreviewLabels {
  return {
    passed: 'Tests pass',
    failed: 'Tests fail',
    payload: 'DTO in',
    form: 'Form model',
    dtoOut: 'DTO out',
    error: 'Mapping error',
    noDto: 'Nothing to send: mapping failed.',
    checks: 'Checks',
    checkNames: {
      expectation: 'Matches the fixture',
      'round-trip': 'DTO → form → DTO',
    },
    pass: 'pass',
    fail: 'fail',
    path: 'Path',
    expected: 'Expected',
    received: 'Received',
    changes: 'What the mapper changed in the DTO',
    noChanges: 'The DTO came back unchanged.',
  };
}

export function createMapperPresentation(): ExperimentPresentation {
  return {
    title: 'Mapper Round-trip Testing',
    task: 'Switch on the naive mapper and find the payload its tests miss.',
    story: [
      'A pure mapper takes dictionaries as arguments, so a test needs no store.',
      'Round-trip alone is not enough: a wrong currency scale survives it.',
    ],
    sources: [
      {
        id: 'mapper',
        label: 'mapper.utils.ts',
        code: 'amount: dto.price.amount_minor / 10 ** currency.minorUnits,',
      },
    ],
  };
}
