import { describe, expect, it } from 'vitest';

import { createWidgetTexts } from '@modules/framework-agnostic/testing';
import { createExperimentSession, IssueSeverity } from '@modules/lab';

import { WidgetFixture } from '../model';
import { createWidgetExperiment } from './widgetExperiment.ts';

function createSession() {
  return createExperimentSession(createWidgetExperiment(createWidgetTexts()));
}

describe('createWidgetExperiment', () => {
  it('expects one listener per live widget with cleanup', () => {
    const { output, valid } = createSession().getSnapshot();
    expect(output).toMatchObject({ leaked: 0, expectedListeners: 2 });
    expect(valid).toBe(true);
  });

  it('predicts a leaked listener per cycle without cleanup', () => {
    const session = createSession();
    session.loadFixture(WidgetFixture.VANILLA_LEAK);
    expect(session.getSnapshot().output).toMatchObject({ leaked: 5, expectedListeners: 7 });
    expect(session.getSnapshot().issues).toEqual([
      {
        code: 'leak',
        severity: IssueSeverity.ERROR,
        message: 'Global listeners outlive their widgets (5)',
        controlId: 'cleanup',
      },
    ]);
  });
});
