/**
 * Закрытые наборы значений лаборатории в виде const-object enum (`erasableSyntaxOnly` запрещает
 * TypeScript `enum`). Каждый enum — и значение (`ControlKind.NUMBER`), и union-тип.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Вид контрола эксперимента; определяет тип значения и способ его нормализации. */
export const ControlKind = {
  NUMBER: 'number',
  SELECT: 'select',
  TOGGLE: 'toggle',
  TEXT: 'text',
} as const;
export type ControlKind = ValueOf<typeof ControlKind>;

/** `error` делает состояние невалидным; `warning` только сообщает. */
export const IssueSeverity = { ERROR: 'error', WARNING: 'warning' } as const;
export type IssueSeverity = ValueOf<typeof IssueSeverity>;

/** Действие посетителя, попадающее в журнал инспектора. */
export const ExperimentAction = {
  CONTROL: 'control',
  FIXTURE: 'fixture',
  RESET: 'reset',
} as const;
export type ExperimentAction = ValueOf<typeof ExperimentAction>;

/** Вкладки рабочего пространства: живая песочница, исходный код и история решения. */
export const WorkspaceTab = { DEMO: 'demo', CODE: 'code', STORY: 'story' } as const;
export type WorkspaceTab = ValueOf<typeof WorkspaceTab>;

/**
 * Раскладка воркспейса: `stack` — одной колонкой (Professional), `split` — две стеклянные колонки
 * HUD Space (рабочая область | параметры и инспектор), на узком экране — одна панель со свёрнутыми
 * параметрами и инспектором.
 */
export const LabLayout = { STACK: 'stack', SPLIT: 'split' } as const;
export type LabLayout = ValueOf<typeof LabLayout>;
