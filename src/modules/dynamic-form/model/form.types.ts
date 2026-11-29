import type { IssueSeverity } from '@modules/lab';

import type {
  FormMode,
  PlanFixture,
  PlanFormStep,
  PlanIssueCode,
  PlanTier,
  RecordStatus,
  StepState,
} from './form.enums.ts';

export type FormFieldValue = string | number | boolean;

/** Значения полей формы — плоский набор. */
export type FormValues = Readonly<Record<string, FormFieldValue>>;

/** Контекст, в котором проверяются правила: сценарий и статус исходной записи. */
export type FormContext = {
  mode: FormMode;
  status: RecordStatus;
};

/** Декларативное правило: к какому шагу и полю относится и когда нарушено. */
export type FormRule<TValues extends FormValues, TStep extends string = string> = {
  code: string;
  step: TStep;
  /** Поле, которое подсвечивается; без него проблема относится ко всей форме. */
  field?: keyof TValues & string;
  severity: IssueSeverity;
  /** Сценарии, в которых правило действует; без списка — во всех. */
  modes?: readonly FormMode[];
  /** `true`, если правило нарушено. */
  test: (values: TValues, context: FormContext) => boolean;
};

/** Описание формы: шаги по порядку, правила и семантика копирования. */
export type FormSchema<TValues extends FormValues, TStep extends string = string> = {
  steps: readonly [TStep, ...TStep[]];
  rules: ReadonlyArray<FormRule<TValues, TStep>>;
  /** Значения копии; без функции копия совпадает с источником. */
  copy?: (values: TValues) => TValues;
};

/** Состояние формы: сценарий, статус источника, запрошенный шаг и значения. */
export type FormState<TValues extends FormValues, TStep extends string = string> = FormContext & {
  step: TStep;
  values: TValues;
};

export type FormViolation<TStep extends string = string> = {
  code: string;
  step: TStep;
  field?: string;
  severity: IssueSeverity;
};

export type StepProgress<TStep extends string = string> = {
  id: TStep;
  state: StepState;
  /** Число ошибок, относящихся к шагу. */
  errors: number;
};

export type FormEvaluation<TStep extends string = string> = {
  /** Шаг, на котором посетитель реально находится: дальше шага с ошибками не пройти. */
  step: TStep;
  /** Запрошенный шаг недоступен из-за ошибок на предыдущих. */
  blocked: boolean;
  steps: ReadonlyArray<StepProgress<TStep>>;
  violations: ReadonlyArray<FormViolation<TStep>>;
  /** Последний шаг достигнут и ошибок нет. */
  canSubmit: boolean;
};

/** Запись, которую форма сохранит. */
export type FormRecord<TValues extends FormValues> = {
  /** `null` — будет создана новая запись. */
  id: string | null;
  status: RecordStatus;
  values: TValues;
};

/** Значения синтетической конфигурации плана. */
export type PlanValues = {
  name: string;
  plan: PlanTier;
  resources: number;
  limit: number;
};

/** Вход эксперимента: контекст формы и значения полей. */
export type PlanFormInput = PlanValues & {
  mode: FormMode;
  status: RecordStatus;
  step: PlanFormStep;
};

export type PlanFormOutput = Omit<FormEvaluation<PlanFormStep>, 'violations'> & {
  requestedStep: PlanFormStep;
  record: FormRecord<PlanValues>;
  /** Потолок лимита для выбранного тарифа. */
  limitCap: number;
  /** Загрузка лимита, в процентах. */
  usage: number;
};

type PlanFieldTexts = { label: string; hint?: string };

/** Тексты эксперимента; приложение передаёт их уже локализованными. */
export type PlanFormTexts = {
  fields: Readonly<Record<keyof PlanFormInput, PlanFieldTexts>>;
  modes: Readonly<Record<FormMode, string>>;
  statuses: Readonly<Record<RecordStatus, string>>;
  steps: Readonly<Record<PlanFormStep, string>>;
  plans: Readonly<Record<PlanTier, string>>;
  fixtures: Readonly<Record<PlanFixture, { label: string; description?: string }>>;
  issues: Readonly<Record<PlanIssueCode, string>>;
  /** Добавляется к имени копии, например « (копия)». */
  copySuffix: string;
};
