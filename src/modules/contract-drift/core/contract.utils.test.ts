import { describe, expect, it } from 'vitest';

import {
  ContractDecision,
  ContractMode,
  DRIFT_PAYLOADS,
  DriftVariant,
  ProblemKind,
} from '../model';
import { buildRows, checkContract, getDecision } from './contract.utils.ts';

function getProblems(variant: DriftVariant, strict = false) {
  return checkContract(DRIFT_PAYLOADS[variant], strict).problems.map(({ path, kind, fatal }) => ({
    path,
    kind,
    fatal,
  }));
}

describe('checkContract', () => {
  it('accepts a valid response as a typed ticket', () => {
    const report = checkContract(DRIFT_PAYLOADS[DriftVariant.VALID], true);
    expect(report.problems).toEqual([]);
    expect(report.ticket).toMatchObject({ id: 'TCK-01', priority: 2 });
  });

  it.each([
    [DriftVariant.MISSING_FIELD, 'title', ProblemKind.MISSING],
    [DriftVariant.WRONG_TYPE, 'priority', ProblemKind.INVALID],
    [DriftVariant.ENUM_DRIFT, 'status', ProblemKind.INVALID],
  ])('reports %s at its path', (variant, path, kind) => {
    const report = checkContract(DRIFT_PAYLOADS[variant], false);
    expect(getProblems(variant)).toEqual([{ path, kind, fatal: true }]);
    expect(report.ticket).toBeNull();
    expect(report.fields).not.toHaveProperty(path);
  });

  it('reads a renamed field as one missing field and one unknown key', () => {
    expect(getProblems(DriftVariant.RENAMED_FIELD)).toEqual([
      { path: 'createdAt', kind: ProblemKind.MISSING, fatal: true },
      { path: 'created_at', kind: ProblemKind.UNKNOWN, fatal: false },
    ]);
  });

  it('tolerates an unknown key unless the contract is strict', () => {
    const loose = checkContract(DRIFT_PAYLOADS[DriftVariant.EXTRA_FIELD], false);
    expect(loose.ticket).not.toBeNull();
    expect(loose.ticket).not.toHaveProperty('assignee');
    expect(getProblems(DriftVariant.EXTRA_FIELD, true)).toEqual([
      { path: 'assignee', kind: ProblemKind.UNKNOWN, fatal: true },
    ]);
    expect(checkContract(DRIFT_PAYLOADS[DriftVariant.EXTRA_FIELD], true).ticket).toBeNull();
  });

  it('rejects a non-object response without throwing', () => {
    expect(checkContract([1, 2], false)).toEqual({
      problems: [
        {
          path: '$',
          kind: ProblemKind.INVALID,
          expected: 'Object',
          received: '[1,2]',
          fatal: true,
        },
      ],
      fields: {},
      ticket: null,
    });
  });
});

describe('getDecision / buildRows', () => {
  const broken = checkContract(DRIFT_PAYLOADS[DriftVariant.ENUM_DRIFT], false);

  it('blocks an invalid response in blocking mode and renders no rows', () => {
    const decision = getDecision(broken, ContractMode.BLOCKING);
    expect(decision).toBe(ContractDecision.BLOCKED);
    expect(buildRows(broken, decision)).toEqual([]);
  });

  it('degrades in diagnostic mode: valid fields stay, the invalid one is null', () => {
    const decision = getDecision(broken, ContractMode.DIAGNOSTIC);
    expect(decision).toBe(ContractDecision.DEGRADED);
    expect(buildRows(broken, decision)).toEqual([
      { field: 'id', value: 'TCK-01' },
      { field: 'title', value: 'Sync failed' },
      { field: 'status', value: null },
      { field: 'priority', value: '2' },
      { field: 'createdAt', value: '2026-01-01T09:30:00Z' },
    ]);
  });

  it('accepts a valid response in either mode', () => {
    const valid = checkContract(DRIFT_PAYLOADS[DriftVariant.VALID], false);
    expect(getDecision(valid, ContractMode.BLOCKING)).toBe(ContractDecision.ACCEPTED);
    expect(getDecision(valid, ContractMode.DIAGNOSTIC)).toBe(ContractDecision.ACCEPTED);
  });
});
