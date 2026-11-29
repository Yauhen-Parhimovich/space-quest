import { ControlKind } from '../model';
import type { ControlDefinition, ControlValue, NumberControl } from '../model';

function toNumber(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

/** Ограничивает число диапазоном и привязывает к сетке шага, отсчитанной от `min`. */
function toNumberValue(control: NumberControl, value: unknown): number | undefined {
  const parsed = toNumber(value);
  if (parsed === undefined) {
    return undefined;
  }
  const step = control.step ?? 1;
  const snapped = control.min + Math.round((parsed - control.min) / step) * step;
  // Округление убирает хвосты плавающей точки (0.1 + 0.2).
  const rounded = Number(snapped.toFixed(10));
  return Math.min(control.max, Math.max(control.min, rounded));
}

/**
 * Приводит сырое значение из UI к типу контрола. `undefined` — значение отклонено: не тот тип,
 * не число или нет такой опции. Числа ограничиваются диапазоном, текст — `maxLength`.
 */
export function toControlValue(
  control: ControlDefinition,
  value: unknown,
): ControlValue | undefined {
  if (control.kind === ControlKind.NUMBER) {
    return toNumberValue(control, value);
  }
  if (control.kind === ControlKind.SELECT) {
    return control.options.find((option) => option.value === value)?.value;
  }
  if (control.kind === ControlKind.TOGGLE) {
    return typeof value === 'boolean' ? value : undefined;
  }
  return typeof value === 'string' ? value.slice(0, control.maxLength) : undefined;
}
