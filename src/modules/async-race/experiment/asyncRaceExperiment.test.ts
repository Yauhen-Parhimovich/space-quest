import { describe, expect, it } from 'vitest';

import { createAsyncRaceTexts } from '@modules/async-race/testing';
import { createExperimentSession, IssueSeverity } from '@modules/lab';

import { RaceFixture } from '../model';
import { createAsyncRaceExperiment } from './asyncRaceExperiment.ts';

function createSession() {
  return createExperimentSession(createAsyncRaceExperiment(createAsyncRaceTexts()));
}

describe('createAsyncRaceExperiment', () => {
  it('starts with responses arriving in order', () => {
    const snapshot = createSession().getSnapshot();
    expect(snapshot.output.stale).toBe(false);
    expect(snapshot.output.results).toEqual(['apple', 'apple pie', 'applet']);
    expect(snapshot.valid).toBe(true);
  });

  it('reports a stale screen as an error in the baseline', () => {
    const session = createSession();
    session.loadFixture(RaceFixture.STALE);
    expect(session.getSnapshot().issues).toEqual([
      {
        code: 'stale',
        severity: IssueSeverity.ERROR,
        message: 'The screen shows results of an outdated request (ap)',
        controlId: 'strategy',
      },
    ]);
    expect(session.getSnapshot().output.results).toHaveLength(7);
  });

  it('warns about a discarded download with latest wins and is clean with abort', () => {
    const session = createSession();
    session.loadFixture(RaceFixture.LATEST_WINS);
    expect(session.getSnapshot().valid).toBe(true);
    expect(session.getSnapshot().issues.map(({ code }) => code)).toEqual(['discarded']);

    session.setControl('strategy', 'abort');
    expect(session.getSnapshot().issues).toEqual([]);
  });

  it('clamps delays to the allowed range', () => {
    const session = createSession();
    session.setControl('firstDelay', 99_999);
    expect(session.getSnapshot().input.firstDelay).toBe(2000);
  });
});
