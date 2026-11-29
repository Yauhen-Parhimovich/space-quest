import { describe, expect, it } from 'vitest';

import { createContractDriftTexts } from '@modules/contract-drift/testing';
import { createExperimentSession, IssueSeverity } from '@modules/lab';

import { ContractDecision, DriftFixture } from '../model';
import { createContractDriftExperiment } from './contractDriftExperiment.ts';

function createSession() {
  return createExperimentSession(createContractDriftExperiment(createContractDriftTexts()));
}

describe('createContractDriftExperiment', () => {
  it('starts with a valid response', () => {
    const snapshot = createSession().getSnapshot();
    expect(snapshot.output.decision).toBe(ContractDecision.ACCEPTED);
    expect(snapshot.valid).toBe(true);
  });

  it('turns a fatal violation into an error only in blocking mode', () => {
    const session = createSession();
    session.loadFixture(DriftFixture.BLOCKED);
    expect(session.getSnapshot().issues).toEqual([
      {
        code: 'invalid',
        severity: IssueSeverity.ERROR,
        message: 'Value does not match the contract (priority)',
        controlId: 'variant',
      },
    ]);
    expect(session.getSnapshot().valid).toBe(false);

    session.setControl('mode', 'diagnostic');
    expect(session.getSnapshot().valid).toBe(true);
    expect(session.getSnapshot().output.decision).toBe(ContractDecision.DEGRADED);
  });

  it('makes an extra key fatal in the strict contract', () => {
    const session = createSession();
    session.loadFixture(DriftFixture.STRICT);
    expect(session.getSnapshot().output.decision).toBe(ContractDecision.BLOCKED);

    session.setControl('strict', false);
    expect(session.getSnapshot().output.decision).toBe(ContractDecision.ACCEPTED);
    expect(session.getSnapshot().issues.map(({ severity }) => severity)).toEqual([
      IssueSeverity.WARNING,
    ]);
  });
});
