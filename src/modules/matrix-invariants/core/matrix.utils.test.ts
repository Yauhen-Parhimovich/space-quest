import { describe, expect, it } from 'vitest';

import { ViolationKind } from '../model';
import { validateMatrix } from './matrix.utils.ts';
import type { MatrixRow } from '../model';

function row(threshold: number, weight: number, min = 0, max = 10): MatrixRow {
  return { threshold, weight, min, max };
}

function getPaths(rows: readonly MatrixRow[], strictOrder = true): string[] {
  return validateMatrix(rows, strictOrder).map(({ kind, path }) => `${kind}:${path}`);
}

describe('validateMatrix', () => {
  it('accepts a valid matrix', () => {
    expect(getPaths([row(0, 60), row(100, 40)])).toEqual([]);
  });

  it('marks every row sharing a threshold', () => {
    expect(getPaths([row(0, 50), row(100, 25), row(100, 25)])).toEqual([
      'duplicate:rows[1].threshold',
      'duplicate:rows[2].threshold',
    ]);
  });

  it('checks the order only in strict mode', () => {
    const rows = [row(100, 50), row(0, 50)];
    expect(getPaths(rows)).toEqual(['order:rows[1].threshold']);
    expect(getPaths(rows, false)).toEqual([]);
  });

  it.each([
    [99, ['weight-total:weights']],
    [100, []],
    [101, ['weight-total:weights']],
  ])('checks the weight total at its boundary (%i)', (total, expected) => {
    expect(getPaths([row(0, 50), row(10, total - 50)])).toEqual(expected);
  });

  it('reports the actual and expected total', () => {
    expect(validateMatrix([row(0, 50), row(10, 40)], true)).toEqual([
      {
        kind: ViolationKind.WEIGHT_TOTAL,
        row: null,
        field: 'weight',
        path: 'weights',
        expected: 100,
        actual: 90,
      },
    ]);
  });

  it.each([
    [5, 5, []],
    [6, 5, ['min-max:rows[0].max']],
  ])('checks min %i against max %i', (min, max, expected) => {
    expect(getPaths([row(0, 50, min, max), row(10, 50)])).toEqual(expected);
  });

  it('accepts adjacent thresholds', () => {
    expect(getPaths([row(0, 50), row(1, 50)])).toEqual([]);
  });
});
