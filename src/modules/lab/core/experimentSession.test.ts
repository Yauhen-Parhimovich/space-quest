import { describe, expect, it, vi } from 'vitest';

import { createDemoExperiment } from '@modules/lab/testing';
import type { DemoInput, DemoOutput } from '@modules/lab/testing';

import { ExperimentAction, LOG_LIMIT } from '../model';
import { createExperimentSession } from './experimentSession.ts';
import type { ExperimentSnapshot } from '../model';

function createSession() {
  return createExperimentSession(createDemoExperiment());
}

describe('createExperimentSession', () => {
  it('starts from the default fixture with an evaluated, valid state', () => {
    const snapshot = createSession().getSnapshot();
    expect(snapshot).toMatchObject({
      revision: 0,
      fixtureId: 'valid',
      dirty: false,
      valid: true,
      issues: [],
      log: [],
      output: { plan: 'standard', usage: 80 },
    });
  });

  it('applies a normalized control value and re-evaluates invariants', () => {
    const session = createSession();
    expect(session.setControl('resources', '40')).toBe(true);
    const snapshot = session.getSnapshot();
    expect(snapshot.input.resources).toBe(40);
    expect(snapshot).toMatchObject({ revision: 1, dirty: true, valid: false });
    expect(snapshot.issues.map((issue) => issue.code)).toEqual(['resources-over-limit']);
    expect(snapshot.log).toEqual([
      { revision: 1, action: ExperimentAction.CONTROL, target: 'resources', value: 40 },
    ]);
  });

  it('keeps warnings from invalidating the state', () => {
    const session = createSession();
    session.setControl('note', '');
    expect(session.getSnapshot()).toMatchObject({ valid: true, issues: [{ code: 'empty-note' }] });
  });

  it('ignores unknown controls, rejected values and unchanged values', () => {
    const session = createSession();
    const listener = vi.fn<(snapshot: ExperimentSnapshot<DemoInput, DemoOutput>) => void>();
    session.subscribe(listener);
    expect(session.setControl('missing', 1)).toBe(false);
    expect(session.setControl('resources', 'abc')).toBe(false);
    expect(session.setControl('resources', 12)).toBe(false);
    expect(session.getSnapshot().revision).toBe(0);
    expect(listener).not.toHaveBeenCalled();
  });

  it('loads fixtures and resets to the default one', () => {
    const session = createSession();
    expect(session.loadFixture('missing')).toBe(false);
    expect(session.loadFixture('over-limit')).toBe(true);
    expect(session.getSnapshot()).toMatchObject({ fixtureId: 'over-limit', valid: false });
    session.setControl('limit', 40);
    session.reset();
    const snapshot = session.getSnapshot();
    expect(snapshot).toMatchObject({ fixtureId: 'valid', dirty: false, valid: true, revision: 3 });
    expect(snapshot.log.map((entry) => entry.action)).toEqual([
      ExperimentAction.RESET,
      ExperimentAction.CONTROL,
      ExperimentAction.FIXTURE,
    ]);
  });

  it('notifies subscribers with immutable snapshots until they unsubscribe', () => {
    const session = createSession();
    const listener = vi.fn<(snapshot: ExperimentSnapshot<DemoInput, DemoOutput>) => void>();
    const unsubscribe = session.subscribe(listener);
    const before = session.getSnapshot();
    session.setControl('notify', true);
    expect(listener).toHaveBeenCalledWith(session.getSnapshot());
    expect(session.getSnapshot()).not.toBe(before);
    expect(before.input.notify).toBe(false);
    unsubscribe();
    session.setControl('notify', false);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('caps the action log', () => {
    const session = createSession();
    for (let count = 1; count <= LOG_LIMIT + 5; count += 1) {
      session.setControl('resources', (count % 50) + 1);
    }
    const { log, revision } = session.getSnapshot();
    expect(log).toHaveLength(LOG_LIMIT);
    expect(log[0]?.revision).toBe(revision);
  });
});
