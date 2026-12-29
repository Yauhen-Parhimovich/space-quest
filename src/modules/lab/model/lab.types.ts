import type { ControlKind, ExperimentAction, IssueSeverity, WorkspaceTab } from './lab.enums.ts';

export type ControlValue = string | number | boolean;

/** Вход эксперимента — плоский набор значений контролов. */
export type ExperimentInput = Readonly<Record<string, ControlValue>>;

/** Ключи `TInput` со значением типа `TValue`; для нетипизированного входа — любая строка. */
type ControlId<TInput, TValue> = string extends keyof TInput
  ? string
  : { [K in keyof TInput]-?: TInput[K] extends TValue ? K : never }[keyof TInput] & string;

type ControlBase = {
  label: string;
  hint?: string;
  /**
   * Значение редактирует визуализация (например, ячейка таблицы), а не панель контролов: контрол
   * не выводится, но нормализация и журнал работают как обычно.
   */
  hidden?: boolean;
};

export type NumberControl<TInput = ExperimentInput> = ControlBase & {
  kind: typeof ControlKind.NUMBER;
  id: ControlId<TInput, number>;
  min: number;
  max: number;
  /** Шаг от `min`; по умолчанию 1. */
  step?: number;
  /** Ползунок вместо поля ввода: значение применяется на ходу, рядом — текущее число. */
  slider?: boolean;
};

export type SelectOption = { value: string; label: string };

export type SelectControl<TInput = ExperimentInput> = ControlBase & {
  kind: typeof ControlKind.SELECT;
  id: ControlId<TInput, string>;
  options: readonly SelectOption[];
};

export type ToggleControl<TInput = ExperimentInput> = ControlBase & {
  kind: typeof ControlKind.TOGGLE;
  id: ControlId<TInput, boolean>;
};

export type TextControl<TInput = ExperimentInput> = ControlBase & {
  kind: typeof ControlKind.TEXT;
  id: ControlId<TInput, string>;
  maxLength?: number;
};

/** Описание контрола: id связан с ключом входа нужного типа (number-контрол — с числом). */
export type ControlDefinition<TInput = ExperimentInput> =
  NumberControl<TInput> | SelectControl<TInput> | ToggleControl<TInput> | TextControl<TInput>;

/** Именованный синтетический вход; первая fixture эксперимента — состояние по умолчанию. */
export type ExperimentFixture<TInput extends ExperimentInput = ExperimentInput> = {
  id: string;
  label: string;
  description?: string;
  input: TInput;
};

export type ExperimentIssue = {
  code: string;
  message: string;
  severity: IssueSeverity;
  /** Контрол, к которому относится проблема. */
  controlId?: string;
};

export type ExperimentResult<TOutput = unknown> = {
  output: TOutput;
  issues: readonly ExperimentIssue[];
};

/**
 * Поведение эксперимента без привязки к фреймворку. `evaluate` — чистая и тотальная функция:
 * вычисляет производное состояние и проблемы, не бросает исключений и не хранит состояние.
 */
export type ExperimentDefinition<
  TInput extends ExperimentInput = ExperimentInput,
  TOutput = unknown,
> = {
  id: string;
  controls: ReadonlyArray<ControlDefinition<TInput>>;
  fixtures: readonly [ExperimentFixture<TInput>, ...Array<ExperimentFixture<TInput>>];
  evaluate(input: TInput): ExperimentResult<TOutput>;
};

export type ExperimentLogEntry = {
  revision: number;
  action: ExperimentAction;
  /** Id контрола или fixture. */
  target?: string;
  value?: ControlValue;
};

/** Неизменяемый снимок сессии: каждое действие создаёт новый объект. */
export type ExperimentSnapshot<
  TInput extends ExperimentInput = ExperimentInput,
  TOutput = unknown,
> = {
  /** Растёт на каждое применённое действие. */
  revision: number;
  /** Последняя загруженная fixture. */
  fixtureId: string;
  /** Вход изменён контролами после загрузки fixture. */
  dirty: boolean;
  input: TInput;
  output: TOutput;
  issues: readonly ExperimentIssue[];
  /** Нет проблем уровня `error`. */
  valid: boolean;
  /** Последние действия, новые в начале. */
  log: readonly ExperimentLogEntry[];
};

export type ExperimentListener<TInput extends ExperimentInput, TOutput> = (
  snapshot: ExperimentSnapshot<TInput, TOutput>,
) => void;

export type ExperimentSession<
  TInput extends ExperimentInput = ExperimentInput,
  TOutput = unknown,
> = {
  getSnapshot: () => ExperimentSnapshot<TInput, TOutput>;
  /** Нормализует значение по описанию контрола; `false`, если оно отклонено или не изменилось. */
  setControl: (id: string, value: unknown) => boolean;
  /** `false`, если fixture с таким id нет. */
  loadFixture: (id: string) => boolean;
  /** Возврат к fixture по умолчанию. */
  reset: () => void;
  /** Возвращает функцию отписки. */
  subscribe: (listener: ExperimentListener<TInput, TOutput>) => () => void;
};

/** Тексты рабочего пространства; приложение передаёт их уже локализованными. */
export type ExperimentPresentation = {
  title: string;
  /** Текущая задача посетителя. */
  task: string;
  /** Абзацы вкладки «история». */
  story: readonly string[];
  /** Фрагменты вкладки «код». */
  sources: readonly ExperimentSource[];
};

export type ExperimentSource = {
  id: string;
  label: string;
  code: string;
};

/** Подписи интерфейса лаборатории. */
export type LabLabels = {
  tabs: Readonly<Record<WorkspaceTab, string>>;
  /** Доступное имя списка вкладок. */
  tabList: string;
  task: string;
  synthetic: string;
  fixture: string;
  reset: string;
  controls: string;
  visual: string;
  inspector: string;
  valid: string;
  invalid: string;
  dirty: string;
  state: string;
  issues: string;
  log: string;
  emptyLog: string;
  actions: Readonly<Record<ExperimentAction, string>>;
};
