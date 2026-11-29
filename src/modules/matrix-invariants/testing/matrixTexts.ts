import type { ExperimentPresentation } from '@modules/lab';

import type { MatrixEditorLabels } from '../components';
import type { MatrixTexts } from '../model';

/** Английские тексты эксперимента для тестов и Storybook. */
export function createMatrixTexts(): MatrixTexts {
  return {
    fields: {
      rows: { label: 'Rows' },
      strictOrder: { label: 'Ascending thresholds', hint: 'Each threshold above the previous' },
    },
    cells: { threshold: 'Threshold', weight: 'Weight, %', min: 'Min', max: 'Max' },
    row: 'row',
    fixtures: {
      valid: { label: 'Valid matrix' },
      duplicate: { label: 'Duplicate threshold', description: 'Two rows share a threshold.' },
      weights: { label: 'Row removed', description: 'Weights no longer add up to 100.' },
      'min-max': { label: 'Min above max', description: 'One row has an empty range.' },
      boundary: {
        label: 'Boundaries',
        description: 'Adjacent thresholds, min = max, equal weights — all valid.',
      },
    },
    violations: {
      duplicate: 'Threshold is not unique',
      order: 'Threshold is not above the previous one',
      'min-max': 'Min is greater than max',
      'weight-total': 'Weights must add up to 100',
    },
  };
}

export function createMatrixEditorLabels(): MatrixEditorLabels {
  return {
    caption: 'Tiers',
    fields: { threshold: 'Threshold', weight: 'Weight, %', min: 'Min', max: 'Max' },
    row: 'row',
    total: 'Total weight',
    valid: 'All invariants hold',
    invalid: 'Violations',
    violations: {
      duplicate: 'threshold is not unique',
      order: 'threshold is not above the previous one',
      'min-max': 'min is greater than max',
      'weight-total': 'weights must add up to 100',
    },
  };
}

export function createMatrixPresentation(): ExperimentPresentation {
  return {
    title: 'Matrix Invariant Editor',
    task: 'Break the matrix and watch where each error lands.',
    story: [
      'Rules span rows: uniqueness, order and a total, not just one field at a time.',
      'Every error has a path to its cell, so the editor can mark exactly what to fix.',
    ],
    sources: [
      {
        id: 'validate',
        label: 'matrix.utils.ts',
        code: 'validateMatrix(rows, strictOrder) // duplicate, order, min-max, weight-total',
      },
    ],
  };
}
