import { ControlKind, IssueSeverity } from '@modules/lab';
import type {
  ControlDefinition,
  ExperimentDefinition,
  ExperimentFixture,
  ExperimentIssue,
} from '@modules/lab';

import { getCellKey, getWeightTotal, readRows, validateMatrix } from '../core';
import {
  CELL_LIMITS,
  MATRIX_FIELDS,
  MATRIX_ROWS,
  MatrixFixture,
  ROW_INDEXES,
  ViolationKind,
} from '../model';
import type {
  CellKey,
  MatrixInput,
  MatrixOutput,
  MatrixTexts,
  MatrixViolation,
  RowIndex,
} from '../model';

/** Корректная матрица из четырёх строк: пороги растут, веса дают 100, `min ≤ max`. */
const baseInput: MatrixInput = {
  rows: 4,
  strictOrder: true,
  threshold0: 0,
  weight0: 40,
  min0: 1,
  max0: 10,
  threshold1: 100,
  weight1: 30,
  min1: 5,
  max1: 20,
  threshold2: 500,
  weight2: 20,
  min2: 10,
  max2: 50,
  threshold3: 1000,
  weight3: 10,
  min3: 20,
  max3: 100,
};

function buildFixtures(
  texts: MatrixTexts,
): ExperimentDefinition<MatrixInput, MatrixOutput>['fixtures'] {
  function build(id: MatrixFixture, input: Partial<MatrixInput>): ExperimentFixture<MatrixInput> {
    return { id, ...texts.fixtures[id], input: { ...baseInput, ...input } };
  }
  return [
    build(MatrixFixture.VALID, {}),
    build(MatrixFixture.DUPLICATE, { threshold2: 100 }),
    build(MatrixFixture.WEIGHTS, { rows: 3 }),
    build(MatrixFixture.MIN_MAX, { min1: 30 }),
    build(MatrixFixture.BOUNDARY, {
      threshold1: 10,
      min1: 20,
      weight0: 25,
      weight1: 25,
      weight2: 25,
      weight3: 25,
    }),
  ];
}

/** Ячейки редактируются в таблице превью, поэтому их контролы скрыты из панели. */
function buildCellControls(texts: MatrixTexts): Array<ControlDefinition<MatrixInput>> {
  return ROW_INDEXES.flatMap((row: RowIndex) =>
    MATRIX_FIELDS.map((field) => {
      const { min, max, step } = CELL_LIMITS[field];
      return {
        kind: ControlKind.NUMBER,
        id: getCellKey(field, row),
        label: `${texts.cells[field]}, ${texts.row} ${row + 1}`,
        hidden: true,
        min,
        max,
        step,
      };
    }),
  );
}

function getControlId(violation: MatrixViolation): CellKey | 'rows' {
  if (violation.row === null) {
    return 'rows';
  }
  const row = ROW_INDEXES[violation.row];
  return row === undefined ? 'rows' : getCellKey(violation.field, row);
}

function toIssue(violation: MatrixViolation, texts: MatrixTexts): ExperimentIssue {
  const detail =
    violation.kind === ViolationKind.WEIGHT_TOTAL
      ? `${violation.actual ?? 0} / ${violation.expected ?? 0}`
      : violation.path;
  return {
    code: violation.kind,
    severity: IssueSeverity.ERROR,
    message: `${texts.violations[violation.kind]} (${detail})`,
    controlId: getControlId(violation),
  };
}

/**
 * Эксперимент Matrix Invariant Editor: строки с порогом, весом и диапазоном. Инварианты — уникальные
 * (и в строгом режиме возрастающие) пороги, `min ≤ max`, сумма весов 100. Каждое нарушение — ошибка
 * с путём к ячейке. Тексты приходят локализованными.
 */
export function createMatrixExperiment(
  texts: MatrixTexts,
): ExperimentDefinition<MatrixInput, MatrixOutput> {
  return {
    id: 'matrix-invariants',
    controls: [
      {
        kind: ControlKind.NUMBER,
        id: 'rows',
        ...texts.fields.rows,
        min: MATRIX_ROWS.MIN,
        max: MATRIX_ROWS.MAX,
      },
      { kind: ControlKind.TOGGLE, id: 'strictOrder', ...texts.fields.strictOrder },
      ...buildCellControls(texts),
    ],
    fixtures: buildFixtures(texts),
    evaluate(input) {
      const rows = readRows(input);
      const violations = validateMatrix(rows, input.strictOrder);
      return {
        output: { rows, violations, weightTotal: getWeightTotal(rows) },
        issues: violations.map((violation) => toIssue(violation, texts)),
      };
    },
  };
}
