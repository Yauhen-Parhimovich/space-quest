import { describe, expect, it } from 'vitest';

import { createExperimentSession, IssueSeverity } from '@modules/lab';
import { createMapperTexts } from '@modules/mapper-roundtrip/testing';

import { MapperFixture } from '../model';
import { createMapperExperiment } from './mapperExperiment.ts';

function createSession() {
  return createExperimentSession(createMapperExperiment(createMapperTexts()));
}

describe('createMapperExperiment', () => {
  it('starts with a canonical payload that passes both checks', () => {
    const snapshot = createSession().getSnapshot();
    expect(snapshot.output.checks.map(({ passed }) => passed)).toEqual([true, true]);
    expect(snapshot.output.changes).toEqual([]);
    expect(snapshot.valid).toBe(true);
  });

  it('shows what normalization changed in the DTO', () => {
    const session = createSession();
    session.loadFixture(MapperFixture.MESSY);
    expect(session.getSnapshot().output.changes.map(({ path }) => path)).toEqual([
      'title',
      'period.starts_at',
      'tags[0]',
      'tags[1]',
      'tags[2]',
    ]);
    expect(session.getSnapshot().valid).toBe(true);
  });

  it('turns a failed check into an error', () => {
    const session = createSession();
    session.loadFixture(MapperFixture.FLOAT);
    expect(session.getSnapshot().issues).toEqual([
      {
        code: 'round-trip',
        severity: IssueSeverity.ERROR,
        message: 'DTO → form → DTO loses data (price.amount_minor)',
        controlId: 'naive',
      },
    ]);

    session.setControl('naive', false);
    expect(session.getSnapshot().valid).toBe(true);
  });

  it('expects a typed error for an unknown status and skips the round-trip', () => {
    const session = createSession();
    session.loadFixture(MapperFixture.UNKNOWN_STATUS);
    const { output, valid } = session.getSnapshot();
    expect(output.result.ok).toBe(false);
    expect(output.dtoOut).toBeNull();
    expect(output.checks.map(({ id }) => id)).toEqual(['expectation']);
    expect(valid).toBe(true);
  });
});
