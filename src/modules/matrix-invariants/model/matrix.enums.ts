/**
 * Закрытые наборы значений Matrix Invariant Editor в виде const-object enum
 * (`erasableSyntaxOnly` запрещает TypeScript `enum`). Каждый enum — и значение, и union-тип.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Поле строки матрицы: порог, вес и диапазон значения. */
export const MatrixField = {
  THRESHOLD: 'threshold',
  WEIGHT: 'weight',
  MIN: 'min',
  MAX: 'max',
} as const;
export type MatrixField = ValueOf<typeof MatrixField>;

/** Нарушенный инвариант. */
export const ViolationKind = {
  DUPLICATE: 'duplicate',
  ORDER: 'order',
  MIN_MAX: 'min-max',
  WEIGHT_TOTAL: 'weight-total',
} as const;
export type ViolationKind = ValueOf<typeof ViolationKind>;

/** Синтетические fixtures эксперимента. */
export const MatrixFixture = {
  VALID: 'valid',
  DUPLICATE: 'duplicate',
  WEIGHTS: 'weights',
  MIN_MAX: 'min-max',
  BOUNDARY: 'boundary',
} as const;
export type MatrixFixture = ValueOf<typeof MatrixFixture>;
