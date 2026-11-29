import { MatrixField } from './matrix.enums.ts';
import type { RowIndex } from './matrix.types.ts';

/** Поля строки в порядке колонок. */
export const MATRIX_FIELDS: readonly MatrixField[] = [
  MatrixField.THRESHOLD,
  MatrixField.WEIGHT,
  MatrixField.MIN,
  MatrixField.MAX,
];

export const ROW_INDEXES: readonly RowIndex[] = [0, 1, 2, 3];

export const MATRIX_ROWS = { MIN: 2, MAX: 4 } as const;

/** Сумма весов строк — ровно 100 %. */
export const WEIGHT_TOTAL = 100;

/** Границы значений ячеек: контролы нормализуют ввод к ним. */
export const CELL_LIMITS: Readonly<
  Record<MatrixField, { min: number; max: number; step: number }>
> = {
  [MatrixField.THRESHOLD]: { min: 0, max: 1000, step: 10 },
  [MatrixField.WEIGHT]: { min: 0, max: 100, step: 5 },
  [MatrixField.MIN]: { min: 0, max: 100, step: 1 },
  [MatrixField.MAX]: { min: 0, max: 100, step: 1 },
};
