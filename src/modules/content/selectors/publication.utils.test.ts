import { describe, expect, it } from 'vitest';

import { createLabExperiment } from '../testing';
import { getPublishedLabs } from './publication.utils.ts';

describe('getPublishedLabs', () => {
  it('drops planned experiments and keeps the order of the rest', () => {
    const labs = [
      createLabExperiment({ id: 'L01' }),
      createLabExperiment({ id: 'L05', publication: { status: 'planned', demo: 'synthetic' } }),
      createLabExperiment({
        id: 'L06',
        publication: { status: 'implemented-unverified', demo: 'synthetic' },
      }),
    ];

    expect(getPublishedLabs(labs).map(({ id }) => id)).toEqual(['L01', 'L06']);
  });
});
