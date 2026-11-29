<template>
  <div class="matrix-editor">
    <p class="matrix-editor__status" role="status">
      <app-status-badge :tone="status.tone">{{ status.label }}</app-status-badge>
    </p>

    <table class="matrix-editor__table">
      <caption class="matrix-editor__caption dq-caption">
        {{
          labels.caption
        }}
      </caption>
      <thead>
        <tr>
          <th scope="col">#</th>
          <th v-for="column in columns" :key="column.id" scope="col">{{ column.label }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.id" :class="row.classes">
          <th scope="row" class="dq-mono">{{ row.number }}</th>
          <td v-for="cell in row.cells" :key="cell.id">
            <input
              :class="cell.classes"
              type="number"
              inputmode="numeric"
              :value="cell.value"
              :aria-label="cell.label"
              :aria-invalid="cell.invalid"
              @change="handleCellChange(cell.id, cell.value, $event)"
            />
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <th scope="row" :colspan="totalSpan">{{ labels.total }}</th>
          <td :class="totalClasses">{{ total }}</td>
          <td :colspan="totalSpan" />
        </tr>
      </tfoot>
    </table>

    <ul v-if="hasViolations" class="matrix-editor__violations">
      <li v-for="violation in violations" :key="violation.key" class="matrix-editor__violation">
        <span class="dq-mono">{{ violation.path }}</span> — {{ violation.message }}
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick } from 'vue';

import { AppStatusBadge, Tone } from '@shared/ui';

import { getCellKey } from '../core';
import { MATRIX_FIELDS, ROW_INDEXES, WEIGHT_TOTAL } from '../model';
import type { CellKey } from '../model';
import type { MatrixEditorEmits, MatrixEditorProps } from './MatrixEditor.types.ts';

/**
 * Редактор матрицы: ячейки правятся прямо в таблице (их контролы скрыты из панели), нарушенные
 * ячейки помечены `aria-invalid`, ошибки строк и суммы весов — списком с путями.
 */
const { output, labels } = defineProps<MatrixEditorProps>();
const emit = defineEmits<MatrixEditorEmits>();

/** Итог весов стоит под колонкой «Вес»: слева № и порог, справа min и max. */
const totalSpan = 2;

const status = computed(() =>
  output.violations.length === 0
    ? { tone: Tone.SUCCESS, label: labels.valid }
    : { tone: Tone.DANGER, label: `${labels.invalid}: ${output.violations.length}` },
);

const columns = computed(() => MATRIX_FIELDS.map((id) => ({ id, label: labels.fields[id] })));

const invalidCells = computed(
  () =>
    new Set(
      output.violations.flatMap(({ row, field }) => {
        const index = row === null ? undefined : ROW_INDEXES[row];
        return index === undefined ? [] : [getCellKey(field, index)];
      }),
    ),
);

const rows = computed(() =>
  output.rows.map((row, index) => {
    const rowIndex = ROW_INDEXES[index] ?? 0;
    const hasError = MATRIX_FIELDS.some((field) =>
      invalidCells.value.has(getCellKey(field, rowIndex)),
    );
    return {
      id: rowIndex,
      number: index + 1,
      classes: { 'matrix-editor__row': true, 'matrix-editor__row--invalid': hasError },
      cells: MATRIX_FIELDS.map((field) => {
        const id = getCellKey(field, rowIndex);
        const invalid = invalidCells.value.has(id);
        return {
          id,
          value: row[field],
          label: `${labels.fields[field]}, ${labels.row} ${index + 1}`,
          invalid,
          classes: {
            'matrix-editor__input dq-mono': true,
            'matrix-editor__input--invalid': invalid,
          },
        };
      }),
    };
  }),
);

const total = computed(() => `${output.weightTotal} / ${WEIGHT_TOTAL}`);

const totalClasses = computed(() => ({
  'matrix-editor__total dq-mono': true,
  'matrix-editor__total--invalid': output.weightTotal !== WEIGHT_TOTAL,
}));

const hasViolations = computed(() => output.violations.length > 0);

const violations = computed(() =>
  output.violations.map(({ kind, path }) => ({
    key: `${kind}-${path}`,
    path,
    message: labels.violations[kind],
  })),
);

function checkInput(target: EventTarget | null): target is HTMLInputElement {
  return target instanceof HTMLInputElement;
}

/** Отклонённое или ограниченное сессией значение возвращается в поле после обновления. */
async function handleCellChange(id: CellKey, current: number, event: Event): Promise<void> {
  const { target } = event;
  if (!checkInput(target)) {
    return;
  }
  const value = Number(target.value);
  if (target.value !== '' && !Number.isNaN(value)) {
    emit('cell-change', id, value);
  }
  await nextTick();
  const cell = rows.value.flatMap(({ cells }) => cells).find((item) => item.id === id);
  target.value = String(cell?.value ?? current);
}
</script>

<style scoped src="./MatrixEditor.css" />
