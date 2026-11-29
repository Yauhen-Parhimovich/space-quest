import { describe, expect, it } from 'vitest';

import { createPlanFormTexts } from '@modules/dynamic-form/testing';
import { createExperimentSession } from '@modules/lab';

import { toCopyName } from '../core';
import {
  PLAN_NAME_MAX_LENGTH,
  PLAN_SOURCE_ID,
  PlanFixture,
  PlanFormStep,
  PlanIssueCode,
  RecordStatus,
} from '../model';
import { createPlanFormExperiment } from './planFormExperiment.ts';

function createSession(fixture?: PlanFixture) {
  const session = createExperimentSession(createPlanFormExperiment(createPlanFormTexts()));
  if (fixture !== undefined) {
    session.loadFixture(fixture);
  }
  return session;
}

function getCodes(fixture?: PlanFixture): string[] {
  return createSession(fixture)
    .getSnapshot()
    .issues.map((issue) => issue.code);
}

describe('createPlanFormExperiment', () => {
  it('starts with a valid create scenario on the first step', () => {
    const snapshot = createSession().getSnapshot();
    expect(snapshot.valid).toBe(true);
    expect(snapshot.output).toMatchObject({
      step: PlanFormStep.PARAMETERS,
      canSubmit: false,
      record: { id: null, status: RecordStatus.DRAFT },
      limitCap: 20,
      usage: 80,
    });
  });

  it('shows a limit error when resources exceed the plan limit', () => {
    const session = createSession(PlanFixture.EDIT_ACTIVE);
    session.setControl('resources', 45);
    const snapshot = session.getSnapshot();
    expect(snapshot.valid).toBe(false);
    expect(snapshot.issues).toContainEqual(
      expect.objectContaining({
        code: PlanIssueCode.RESOURCES_OVER_LIMIT,
        controlId: 'resources',
        message: 'Resources exceed the plan limit.',
      }),
    );
  });

  it('blocks the review step until limit errors are fixed', () => {
    const session = createSession(PlanFixture.OVER_LIMIT);
    expect(session.getSnapshot().output).toMatchObject({
      requestedStep: PlanFormStep.REVIEW,
      step: PlanFormStep.LIMITS,
      blocked: true,
    });
    expect(getCodes(PlanFixture.OVER_LIMIT)).toEqual([
      PlanIssueCode.LIMIT_OVER_CAP,
      PlanIssueCode.RESOURCES_OVER_LIMIT,
    ]);

    session.setControl('limit', 20);
    session.setControl('resources', 10);
    expect(session.getSnapshot().output).toMatchObject({
      step: PlanFormStep.REVIEW,
      blocked: false,
      canSubmit: true,
    });
  });

  it('makes the dependent cap follow the plan', () => {
    const session = createSession(PlanFixture.EDIT_ACTIVE);
    session.setControl('plan', 'standard');
    expect(session.getSnapshot().issues.map((issue) => issue.code)).toContain(
      PlanIssueCode.LIMIT_OVER_CAP,
    );
    expect(session.getSnapshot().output.limitCap).toBe(20);
  });

  it('edits keep the source id and status', () => {
    expect(createSession(PlanFixture.EDIT_ACTIVE).getSnapshot().output.record).toMatchObject({
      id: PLAN_SOURCE_ID,
      status: RecordStatus.ACTIVE,
    });
  });

  it('copies become a new draft with a suffixed name', () => {
    const { output } = createSession(PlanFixture.COPY_ACTIVE).getSnapshot();
    expect(output.canSubmit).toBe(true);
    expect(output.record).toEqual({
      id: null,
      status: RecordStatus.DRAFT,
      values: { name: 'Team space (copy)', plan: 'premium', resources: 30, limit: 40 },
    });
  });

  it('forbids editing an archived record but allows copying it', () => {
    const session = createSession(PlanFixture.ARCHIVED);
    expect(session.getSnapshot().output.step).toBe(PlanFormStep.PARAMETERS);
    expect(getCodes(PlanFixture.ARCHIVED)).toEqual([PlanIssueCode.ARCHIVED_READONLY]);

    session.setControl('mode', 'copy');
    expect(session.getSnapshot().valid).toBe(true);
  });

  it('requires a name and warns about high usage', () => {
    const session = createSession();
    session.setControl('name', '  ');
    session.setControl('resources', 10);
    expect(session.getSnapshot().issues.map((issue) => [issue.code, issue.severity])).toEqual([
      [PlanIssueCode.NAME_REQUIRED, 'error'],
      [PlanIssueCode.USAGE_HIGH, 'warning'],
    ]);
  });

  it('returns to the default fixture on reset', () => {
    const session = createSession(PlanFixture.OVER_LIMIT);
    session.reset();
    expect(session.getSnapshot()).toMatchObject({ fixtureId: PlanFixture.CREATE, valid: true });
  });
});

describe('toCopyName', () => {
  it('appends the suffix', () => {
    expect(toCopyName(' Team ', ' (copy)', 24)).toBe('Team (copy)');
  });

  it('shortens the base name to keep the whole suffix', () => {
    const name = toCopyName('A very long configuration name', ' (copy)', PLAN_NAME_MAX_LENGTH);
    expect(name).toBe('A very long confi (copy)');
    expect(name).toHaveLength(PLAN_NAME_MAX_LENGTH);
  });
});
