<template>
  <fieldset class="lab-controls">
    <legend class="lab-controls__legend dq-eyebrow">{{ legend }}</legend>
    <div v-for="control in controls" :key="control.id" class="lab-controls__field">
      <label v-if="checkToggle(control)" class="lab-controls__toggle">
        <input
          type="checkbox"
          :checked="getChecked(control)"
          :aria-describedby="getHintRef(control)"
          @change="handleToggle(control, $event)"
        />
        {{ control.label }}
      </label>
      <template v-else>
        <label class="lab-controls__label" :for="getInputId(control)">{{ control.label }}</label>
        <select
          v-if="checkSelect(control)"
          :id="getInputId(control)"
          class="lab-controls__input"
          :value="getValue(control)"
          :aria-describedby="getHintRef(control)"
          :aria-invalid="checkInvalid(control)"
          @change="handleValue(control, $event)"
        >
          <option v-for="option in control.options" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
        <div v-else-if="checkSlider(control)" class="lab-controls__slider">
          <input
            :id="getInputId(control)"
            class="lab-controls__range"
            type="range"
            :min="control.min"
            :max="control.max"
            :step="getStep(control)"
            :value="getValue(control)"
            :aria-describedby="getHintRef(control)"
            @input="handleValue(control, $event)"
          />
          <output class="lab-controls__value" :for="getInputId(control)">
            {{ getValue(control) }}
          </output>
        </div>
        <input
          v-else-if="checkNumber(control)"
          :id="getInputId(control)"
          class="lab-controls__input"
          type="number"
          inputmode="decimal"
          :min="control.min"
          :max="control.max"
          :step="getStep(control)"
          :value="getValue(control)"
          :aria-describedby="getHintRef(control)"
          :aria-invalid="checkInvalid(control)"
          @change="handleValue(control, $event)"
        />
        <input
          v-else
          :id="getInputId(control)"
          class="lab-controls__input"
          type="text"
          :maxlength="getMaxLength(control)"
          :value="getValue(control)"
          :aria-describedby="getHintRef(control)"
          :aria-invalid="checkInvalid(control)"
          @input="handleValue(control, $event)"
        />
      </template>
      <p v-if="control.hint" :id="getHintId(control)" class="lab-controls__hint dq-caption">
        {{ control.hint }}
      </p>
    </div>
  </fieldset>
</template>

<script setup lang="ts">
import { nextTick, useId } from 'vue';

import { ControlKind } from '../model';
import type {
  ControlDefinition,
  ControlValue,
  NumberControl,
  SelectControl,
  ToggleControl,
} from '../model';
import type { LabControlsEmits, LabControlsProps } from './LabControls.types.ts';

/**
 * Форма контролов эксперимента, построенная по их описаниям. Значения не хранит: отдаёт сырое
 * значение событием `change`, нормализацию делает сессия. Числа применяются по `change`
 * (blur/Enter), ползунки — на ходу, после чего поле синхронизируется с нормализованным значением.
 */
const { controls, input, legend, invalidIds = [] } = defineProps<LabControlsProps>();

const emit = defineEmits<LabControlsEmits>();

const baseId = useId();

function checkToggle(control: ControlDefinition): control is ToggleControl {
  return control.kind === ControlKind.TOGGLE;
}

function checkSelect(control: ControlDefinition): control is SelectControl {
  return control.kind === ControlKind.SELECT;
}

function checkNumber(control: ControlDefinition): control is NumberControl {
  return control.kind === ControlKind.NUMBER;
}

function checkSlider(control: ControlDefinition): control is NumberControl & { slider: true } {
  return control.kind === ControlKind.NUMBER && control.slider === true;
}

function checkInvalid(control: ControlDefinition): boolean {
  return invalidIds.includes(control.id);
}

function getValue(control: ControlDefinition): ControlValue | undefined {
  return input[control.id];
}

function getChecked(control: ToggleControl): boolean {
  return input[control.id] === true;
}

function getStep(control: NumberControl): number {
  return control.step ?? 1;
}

function getMaxLength(control: ControlDefinition): number | undefined {
  return control.kind === ControlKind.TEXT ? control.maxLength : undefined;
}

function getInputId(control: ControlDefinition): string {
  return `${baseId}-${control.id}`;
}

function getHintId(control: ControlDefinition): string {
  return `${getInputId(control)}-hint`;
}

function getHintRef(control: ControlDefinition): string | undefined {
  return control.hint === undefined ? undefined : getHintId(control);
}

function handleToggle(control: ControlDefinition, event: Event): void {
  if (event.target instanceof HTMLInputElement) {
    emit('change', control.id, event.target.checked);
  }
}

async function handleValue(control: ControlDefinition, event: Event): Promise<void> {
  const { target } = event;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) {
    return;
  }
  emit('change', control.id, target.value);
  if (control.kind !== ControlKind.NUMBER) {
    return;
  }
  // Отклонённое или ограниченное число не меняет состояние — возвращаем полю актуальное значение.
  await nextTick();
  target.value = String(getValue(control) ?? '');
}
</script>

<style scoped src="./LabControls.css" />
