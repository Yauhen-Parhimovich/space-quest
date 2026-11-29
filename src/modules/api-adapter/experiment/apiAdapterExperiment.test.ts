import { describe, expect, it } from 'vitest';

import { createApiAdapterTexts } from '@modules/api-adapter/testing';
import { createExperimentSession } from '@modules/lab';

import { AdapterFixture, AdapterIssueCode, ApiContract } from '../model';
import { createApiAdapterExperiment } from './apiAdapterExperiment.ts';

function createSession(fixture?: AdapterFixture) {
  const session = createExperimentSession(createApiAdapterExperiment(createApiAdapterTexts()));
  if (fixture !== undefined) {
    session.loadFixture(fixture);
  }
  return session;
}

describe('createApiAdapterExperiment', () => {
  it('shows the same rows for v1 and v2', () => {
    const v1 = createSession().getSnapshot();
    const v2 = createSession(AdapterFixture.V2).getSnapshot();
    expect(v1.valid).toBe(true);
    expect(v2.valid).toBe(true);
    expect(v2.output.rows).toEqual(v1.output.rows);
    expect(v2.output.request?.contract).toBe(ApiContract.V2);
  });

  it('reports a damaged payload and builds no table or request', () => {
    const { valid, issues, output } = createSession(AdapterFixture.DAMAGED).getSnapshot();
    expect(valid).toBe(false);
    expect(output.rows).toEqual([]);
    expect(output.request).toBeNull();
    expect(issues).toContainEqual(
      expect.objectContaining({
        code: AdapterIssueCode.PAYLOAD_INVALID,
        controlId: 'variant',
        message: 'The payload does not match the contract (groups)',
      }),
    );
  });

  it('reports changed semantics', () => {
    const { issues } = createSession(AdapterFixture.SEMANTIC_DRIFT).getSnapshot();
    expect(issues.map((issue) => issue.code)).toEqual([AdapterIssueCode.SEMANTICS_UNSUPPORTED]);
  });

  it('edits a row and generates a request of the selected contract', () => {
    const { output } = createSession(AdapterFixture.EDIT).getSnapshot();
    expect(output.rows).toEqual([
      { category: 'A', quantity: 5, edited: false },
      { category: 'B', quantity: 12, edited: false },
      { category: 'C', quantity: 7, edited: true },
    ]);
    expect(output.request).toMatchObject({
      contract: ApiContract.V1,
      body: { units: [{ code: 'A' }, { code: 'B' }, { code: 'C', total: 7 }] },
    });
  });

  it('warns that editing needs a domain model', () => {
    const session = createSession(AdapterFixture.EDIT);
    session.setControl('variant', 'damaged');
    expect(session.getSnapshot().issues.at(-1)).toMatchObject({
      code: AdapterIssueCode.EDIT_UNAVAILABLE,
      severity: 'warning',
      controlId: 'editing',
    });
  });

  it('returns to the v1 fixture on reset', () => {
    const session = createSession(AdapterFixture.DAMAGED);
    session.reset();
    expect(session.getSnapshot()).toMatchObject({ fixtureId: AdapterFixture.V1, valid: true });
  });
});
