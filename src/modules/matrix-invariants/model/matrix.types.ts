import type { MatrixField, MatrixFixture, ViolationKind } from './matrix.enums.ts';

/** Индекс строки матрицы; строк не больше четырёх. */
export type RowIndex = 0 | 1 | 2 | 3;

/** Ключ ячейки во входе эксперимента: `threshold0`, `weight2`… */
export type CellKey = `${MatrixField}${RowIndex}`;

export type MatrixRow = Readonly<Record<MatrixField, number>>;

/** Вход эксперимента: число строк, строгий порядок порогов и плоские ячейки. */
export type MatrixInput = { rows: number; strictOrder: boolean } & Readonly<
  Record<CellKey, number>
>;

/** Нарушение инварианта; `row: null` — нарушение всей матрицы (сумма весов). */
export type MatrixViolation = {
  kind: ViolationKind;
  row: number | null;
  field: MatrixField;
  /** Путь для сообщений и тестов: `rows[1].threshold`, `weights`. */
  path: string;
  /** Ожидаемое и фактическое — для суммы весов. */
  expected?: number;
  actual?: number;
};

export type MatrixOutput = {
  rows: readonly MatrixRow[];
  violations: readonly MatrixViolation[];
  weightTotal: number;
};

type MatrixFieldTexts = { label: string; hint?: string };

/** Тексты эксперимента; приложение передаёт их уже локализованными. */
export type MatrixTexts = {
  fields: { rows: MatrixFieldTexts; strictOrder: MatrixFieldTexts };
  /** Подписи ячеек: «Порог, строка 2» — строка подставляется превью/экспериментом. */
  cells: Readonly<Record<MatrixField, string>>;
  row: string;
  fixtures: Readonly<Record<MatrixFixture, { label: string; description?: string }>>;
  violations: Readonly<Record<ViolationKind, string>>;
};
