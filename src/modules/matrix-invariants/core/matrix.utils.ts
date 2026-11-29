import { MatrixField, ROW_INDEXES, ViolationKind, WEIGHT_TOTAL } from '../model';
import type { CellKey, MatrixInput, MatrixRow, MatrixViolation, RowIndex } from '../model';

export function getCellKey(field: MatrixField, row: RowIndex): CellKey {
  return `${field}${row}`;
}

/** Первые `rows` строк из плоского входа. */
export function readRows(input: MatrixInput): MatrixRow[] {
  return ROW_INDEXES.slice(0, input.rows).map((row) => ({
    threshold: input[getCellKey(MatrixField.THRESHOLD, row)],
    weight: input[getCellKey(MatrixField.WEIGHT, row)],
    min: input[getCellKey(MatrixField.MIN, row)],
    max: input[getCellKey(MatrixField.MAX, row)],
  }));
}

function buildViolation(kind: ViolationKind, row: number, field: MatrixField): MatrixViolation {
  return { kind, row, field, path: `rows[${row}].${field}` };
}

/** Порог встречается больше одного раза — ошибка у каждой такой строки. */
function findDuplicates(rows: readonly MatrixRow[]): MatrixViolation[] {
  return rows.flatMap(({ threshold }, index) =>
    rows.filter((row) => row.threshold === threshold).length > 1
      ? [buildViolation(ViolationKind.DUPLICATE, index, MatrixField.THRESHOLD)]
      : [],
  );
}

/** Строгий порядок: порог строки больше порога предыдущей (повторы уже отмечены отдельно). */
function findOrder(rows: readonly MatrixRow[]): MatrixViolation[] {
  return rows.flatMap((row, index) => {
    const previous = rows[index - 1];
    return previous !== undefined && row.threshold < previous.threshold
      ? [buildViolation(ViolationKind.ORDER, index, MatrixField.THRESHOLD)]
      : [];
  });
}

function findMinMax(rows: readonly MatrixRow[]): MatrixViolation[] {
  return rows.flatMap(({ min, max }, index) =>
    min > max ? [buildViolation(ViolationKind.MIN_MAX, index, MatrixField.MAX)] : [],
  );
}

export function getWeightTotal(rows: readonly MatrixRow[]): number {
  return rows.reduce((total, { weight }) => total + weight, 0);
}

/**
 * Инварианты матрицы: уникальные пороги, (в строгом режиме) возрастающие пороги, `min ≤ max`
 * в каждой строке и сумма весов ровно 100. Ошибки строк — с путями, ошибка суммы — у матрицы.
 */
export function validateMatrix(
  rows: readonly MatrixRow[],
  strictOrder: boolean,
): MatrixViolation[] {
  const total = getWeightTotal(rows);
  const totalViolation: MatrixViolation[] =
    total === WEIGHT_TOTAL
      ? []
      : [
          {
            kind: ViolationKind.WEIGHT_TOTAL,
            row: null,
            field: MatrixField.WEIGHT,
            path: 'weights',
            expected: WEIGHT_TOTAL,
            actual: total,
          },
        ];
  return [
    ...findDuplicates(rows),
    ...(strictOrder ? findOrder(rows) : []),
    ...findMinMax(rows),
    ...totalViolation,
  ];
}
