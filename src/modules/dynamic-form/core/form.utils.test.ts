import { describe, expect, it } from 'vitest';

import { IssueSeverity } from '@modules/lab';

import { FormMode, RecordStatus, StepState } from '../model';
import { buildRecord, evaluateForm } from './form.utils.ts';
import type { FormSchema, FormState } from '../model';

type Values = { a: number; b: number };

const schema: FormSchema<Values> = {
  steps: ['first', 'second', 'third'],
  rules: [
    {
      code: 'a-positive',
      step: 'first',
      field: 'a',
      severity: IssueSeverity.ERROR,
      test: (v) => v.a <= 0,
    },
    {
      code: 'b-over-a',
      step: 'second',
      field: 'b',
      severity: IssueSeverity.ERROR,
      test: (v) => v.b > v.a,
    },
    { code: 'b-even', step: 'second', severity: IssueSeverity.WARNING, test: (v) => v.b % 2 === 1 },
    {
      code: 'no-archived-edit',
      step: 'first',
      severity: IssueSeverity.ERROR,
      modes: [FormMode.EDIT],
      test: (_v, context) => context.status === RecordStatus.ARCHIVED,
    },
  ],
  copy: (values) => ({ ...values, a: values.a + 100 }),
};

function buildState(overrides: Partial<FormState<Values>> = {}): FormState<Values> {
  return {
    mode: FormMode.CREATE,
    status: RecordStatus.DRAFT,
    step: 'third',
    values: { a: 4, b: 2 },
    ...overrides,
  };
}

describe('evaluateForm', () => {
  it('reaches the requested last step when there are no errors', () => {
    const result = evaluateForm(schema, buildState());
    expect(result).toMatchObject({ step: 'third', blocked: false, canSubmit: true });
    expect(result.steps.map((step) => step.state)).toEqual([
      StepState.DONE,
      StepState.DONE,
      StepState.CURRENT,
    ]);
  });

  it('stops at the first step with errors before a transition', () => {
    const result = evaluateForm(schema, buildState({ values: { a: 4, b: 6 } }));
    expect(result).toMatchObject({ step: 'second', blocked: true, canSubmit: false });
    expect(result.steps.map((step) => [step.state, step.errors])).toEqual([
      [StepState.DONE, 0],
      [StepState.CURRENT, 1],
      [StepState.LOCKED, 0],
    ]);
  });

  it('does not block a step earlier than the invalid one', () => {
    const result = evaluateForm(schema, buildState({ step: 'first', values: { a: 4, b: 6 } }));
    expect(result).toMatchObject({ step: 'first', blocked: false, canSubmit: false });
  });

  it('keeps warnings without blocking', () => {
    const result = evaluateForm(schema, buildState({ values: { a: 4, b: 3 } }));
    expect(result.canSubmit).toBe(true);
    expect(result.violations).toEqual([
      { code: 'b-even', step: 'second', severity: IssueSeverity.WARNING },
    ]);
  });

  it('applies mode-specific rules only in their modes', () => {
    const archived = { status: RecordStatus.ARCHIVED };
    expect(evaluateForm(schema, buildState({ ...archived, mode: FormMode.EDIT })).step).toBe(
      'first',
    );
    expect(evaluateForm(schema, buildState({ ...archived, mode: FormMode.COPY })).canSubmit).toBe(
      true,
    );
  });

  it('treats an unknown step as the first one', () => {
    expect(evaluateForm(schema, buildState({ step: 'missing' })).step).toBe('first');
  });
});

describe('buildRecord', () => {
  it('creates a new draft', () => {
    const state = buildState({ status: RecordStatus.ACTIVE });
    expect(buildRecord(schema, state, 'src')).toEqual({
      id: null,
      status: RecordStatus.DRAFT,
      values: { a: 4, b: 2 },
    });
  });

  it('keeps the source id and status on edit', () => {
    const state = buildState({ mode: FormMode.EDIT, status: RecordStatus.ACTIVE });
    expect(buildRecord(schema, state, 'src')).toMatchObject({
      id: 'src',
      status: RecordStatus.ACTIVE,
    });
  });

  it('turns a copy into a new draft with copied values', () => {
    const state = buildState({ mode: FormMode.COPY, status: RecordStatus.ACTIVE });
    expect(buildRecord(schema, state, 'src')).toEqual({
      id: null,
      status: RecordStatus.DRAFT,
      values: { a: 104, b: 2 },
    });
  });

  it('copies values as is without a copy function', () => {
    const { copy: _copy, ...plain } = schema;
    const state = buildState({ mode: FormMode.COPY });
    expect(buildRecord(plain, state, 'src').values).toEqual({ a: 4, b: 2 });
  });
});
