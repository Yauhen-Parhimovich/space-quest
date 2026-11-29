# Matrix Invariant Editor (`@modules/matrix-invariants`)

A tier matrix (threshold, weight, min, max per row) checked against cross-row invariants, plus
a lab experiment built on it (KB L09). All data is synthetic.

## Layers

| Folder        | What                                                                  | Depends on              |
| ------------- | --------------------------------------------------------------------- | ----------------------- |
| `model/`      | Fields, violations, flat `MatrixInput` (`threshold0`…), limits        | —                       |
| `core/`       | `readRows`, `validateMatrix`, `getWeightTotal`, `getCellKey`          | `model/`                |
| `experiment/` | `createMatrixExperiment(texts)` — cells are hidden controls           | `core/`, `@modules/lab` |
| `components/` | `MatrixEditor` — editable table, invalid cells, row and matrix errors | `@shared/ui`, Vue       |
| `testing/`    | English texts, editor labels and presentation for tests and stories   | `model/`                |

`core/` is internal: the public entry exports the model, the experiment and the component.

## Invariants

- Thresholds are unique; with `strictOrder` each one is above the previous row's.
- `min ≤ max` in every row (equal is valid).
- Weights add up to exactly 100; this error belongs to the matrix, not to a row.
- Every violation has a path (`rows[1].max`, `weights`) and maps to a cell control, so the editor
  marks the exact cell. Cells are `hidden` controls: the session clamps them to their limits, the
  table edits them instead of the controls panel.
