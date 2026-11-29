import type { Locale } from '@modules/content';
import type { ExperimentPresentation } from '@modules/lab';
import type { MatrixEditorLabels, MatrixTexts } from '@modules/matrix-invariants';

/** Тексты песочницы Matrix Invariant Editor; типизированы контрактом модуля. */
export const MATRIX_TEXTS: Readonly<Record<Locale, MatrixTexts>> = {
  ru: {
    fields: {
      rows: { label: 'Строк' },
      strictOrder: { label: 'Пороги по возрастанию', hint: 'Каждый порог выше предыдущего' },
    },
    cells: { threshold: 'Порог', weight: 'Вес, %', min: 'Мин.', max: 'Макс.' },
    row: 'строка',
    fixtures: {
      valid: { label: 'Валидная матрица' },
      duplicate: { label: 'Повтор порога', description: 'У двух строк один порог.' },
      weights: { label: 'Строка удалена', description: 'Веса больше не дают 100.' },
      'min-max': { label: 'Мин. больше макс.', description: 'У строки пустой диапазон.' },
      boundary: {
        label: 'Границы',
        description: 'Соседние пороги, мин. = макс., равные веса — всё валидно.',
      },
    },
    violations: {
      duplicate: 'Порог не уникален',
      order: 'Порог не выше предыдущего',
      'min-max': 'Мин. больше макс.',
      'weight-total': 'Сумма весов должна быть 100',
    },
  },
  en: {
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
  },
};

export const MATRIX_EDITOR_LABELS: Readonly<Record<Locale, MatrixEditorLabels>> = {
  ru: {
    caption: 'Уровни',
    fields: { threshold: 'Порог', weight: 'Вес, %', min: 'Мин.', max: 'Макс.' },
    row: 'строка',
    total: 'Сумма весов',
    valid: 'Все инварианты соблюдены',
    invalid: 'Нарушений',
    violations: {
      duplicate: 'порог не уникален',
      order: 'порог не выше предыдущего',
      'min-max': 'мин. больше макс.',
      'weight-total': 'сумма весов должна быть 100',
    },
  },
  en: {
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
  },
};

const VALIDATE_SOURCE = {
  id: 'validate',
  label: 'matrix.utils.ts',
  code: [
    'export function validateMatrix(rows: readonly MatrixRow[], strictOrder: boolean) {',
    '  const total = getWeightTotal(rows);',
    '  return [',
    '    ...findDuplicates(rows), // rows[i].threshold — у каждой повторяющейся строки',
    '    ...(strictOrder ? findOrder(rows) : []),',
    '    ...findMinMax(rows), // rows[i].max, min = max допустимо',
    "    ...(total === WEIGHT_TOTAL ? [] : [{ kind: 'weight-total', path: 'weights' }]),",
    '  ];',
    '}',
  ].join('\n'),
};

const TEST_SOURCE = {
  id: 'test',
  label: 'matrix.utils.test.ts',
  code: [
    'it.each([',
    "  [99, ['weight-total:weights']],",
    '  [100, []],',
    "  [101, ['weight-total:weights']],",
    "])('checks the weight total at its boundary (%i)', (total, expected) => {",
    '  expect(getPaths([row(0, 50), row(10, total - 50)])).toEqual(expected);',
    '});',
  ].join('\n'),
};

export const MATRIX_PRESENTATION: Readonly<Record<Locale, ExperimentPresentation>> = {
  ru: {
    title: 'Matrix Invariant Editor',
    task: 'Сломайте матрицу и посмотрите, куда попадает каждая ошибка.',
    story: [
      'Правила охватывают строки целиком: уникальность, порядок и сумма, а не одно поле.',
      'У каждой ошибки есть путь до ячейки, поэтому редактор отмечает ровно то, что нужно исправить.',
    ],
    sources: [VALIDATE_SOURCE, TEST_SOURCE],
  },
  en: {
    title: 'Matrix Invariant Editor',
    task: 'Break the matrix and watch where each error lands.',
    story: [
      'Rules span rows: uniqueness, order and a total, not just one field at a time.',
      'Every error has a path to its cell, so the editor can mark exactly what to fix.',
    ],
    sources: [VALIDATE_SOURCE, TEST_SOURCE],
  },
};
