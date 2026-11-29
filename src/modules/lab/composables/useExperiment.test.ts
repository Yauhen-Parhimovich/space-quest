import { describe, expect, it } from 'vitest';
import { effectScope } from 'vue';

import { createDemoExperiment } from '@modules/lab/testing';

import { useExperiment } from './useExperiment.ts';

describe('useExperiment', () => {
  it('exposes the session snapshot reactively and stops after scope disposal', () => {
    const scope = effectScope();
    const experiment = scope.run(() => useExperiment(createDemoExperiment()));
    if (!experiment) {
      throw new Error('scope did not run');
    }
    expect(experiment.snapshot.value.revision).toBe(0);

    experiment.setControl('resources', 40);
    expect(experiment.snapshot.value).toMatchObject({ revision: 1, valid: false });

    experiment.loadFixture('over-limit');
    expect(experiment.snapshot.value.fixtureId).toBe('over-limit');

    scope.stop();
    experiment.reset();
    expect(experiment.snapshot.value.fixtureId).toBe('over-limit');
  });
});
