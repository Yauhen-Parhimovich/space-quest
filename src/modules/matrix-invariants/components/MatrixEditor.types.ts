import type { CellKey, MatrixField, MatrixOutput, ViolationKind } from '../model';

/** Подписи редактора; приложение передаёт их уже локализованными. */
export type MatrixEditorLabels = {
  caption: string;
  fields: Readonly<Record<MatrixField, string>>;
  /** Префикс номера строки: «Строка». */
  row: string;
  total: string;
  valid: string;
  invalid: string;
  violations: Readonly<Record<ViolationKind, string>>;
};

export type MatrixEditorProps = {
  output: MatrixOutput;
  labels: MatrixEditorLabels;
};

export type MatrixEditorEmits = {
  'cell-change': [id: CellKey, value: number];
};
