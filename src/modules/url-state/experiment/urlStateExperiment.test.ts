import { describe, expect, it } from 'vitest';

import { createExperimentSession, IssueSeverity } from '@modules/lab';
import { createUrlStateTexts } from '@modules/url-state/testing';

import { UrlFixture } from '../model';
import { createUrlStateExperiment } from './urlStateExperiment.ts';

function createSession() {
  return createExperimentSession(createUrlStateExperiment(createUrlStateTexts()));
}

describe('createUrlStateExperiment', () => {
  it('builds the URL from the state and restores it back', () => {
    const session = createSession();
    session.loadFixture(UrlFixture.DEEP_LINK);
    expect(session.getSnapshot().output).toMatchObject({
      url: '?status=open&sort=priority&dir=asc&page=2',
      roundTrip: true,
    });
  });

  it('warns when the page does not exist', () => {
    const session = createSession();
    session.loadFixture(UrlFixture.OUT_OF_RANGE);
    expect(session.getSnapshot().issues).toEqual([
      {
        code: 'page-clamped',
        severity: IssueSeverity.WARNING,
        message: 'The page does not exist, the last one is shown (9 → 2)',
        controlId: 'page',
      },
    ]);
  });
});
