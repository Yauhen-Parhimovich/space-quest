import { describe, expect, it } from 'vitest';

import { createExperimentSession, IssueSeverity } from '@modules/lab';
import { createMatrixTexts } from '@modules/matrix-invariants/testing';

import { MatrixFixture } from '../model';
import { createMatrixExperiment } from './matrixExperiment.ts';

function createSession() {
  return createExperimentSession(createMatrixExperiment(createMatrixTexts()));
}

describe('createMatrixExperiment', () => {
  it('starts with a valid four-row matrix', () => {
    const { output, valid } = createSession().getSnapshot();
    expect(output.rows).toHaveLength(4);
    expect(output.weightTotal).toBe(100);
    expect(valid).toBe(true);
  });

  it('links a row error to its cell control and a total error to the rows control', () => {
    const session = createSession();
    session.loadFixture(MatrixFixture.MIN_MAX);
    expect(session.getSnapshot().issues).toEqual([
      {
        code: 'min-max',
        severity: IssueSeverity.ERROR,
        message: 'Min is greater than max (rows[1].max)',
        controlId: 'max1',
      },
    ]);
    session.loadFixture(MatrixFixture.WEIGHTS);
    expect(
      session.getSnapshot().issues.map(({ controlId, message }) => [controlId, message]),
    ).toEqual([['rows', 'Weights must add up to 100 (90 / 100)']]);
  });

  it('keeps boundary values valid', () => {
    const session = createSession();
    session.loadFixture(MatrixFixture.BOUNDARY);
    expect(session.getSnapshot().valid).toBe(true);
  });

  it('clamps a hidden cell control like any other', () => {
    const session = createSession();
    session.setControl('weight0', 140);
    expect(session.getSnapshot().input.weight0).toBe(100);
  });
});
