import type { Locale } from '@modules/content';
import type { PlanFormPreviewLabels, PlanFormTexts } from '@modules/dynamic-form';
import type { ExperimentPresentation } from '@modules/lab';

/**
 * Тексты песочницы Dynamic Form Engine. Вложенные словари типизированы контрактом модуля, поэтому
 * живут здесь, а не в JSON-локалях: пропущенный ключ ловит компилятор.
 */
export const PLAN_FORM_TEXTS: Readonly<Record<Locale, PlanFormTexts>> = {
  ru: {
    fields: {
      mode: { label: 'Сценарий' },
      status: { label: 'Статус исходной записи' },
      step: { label: 'Запрошенный шаг' },
      name: { label: 'Название' },
      plan: { label: 'Тариф' },
      resources: { label: 'Ресурсы' },
      limit: { label: 'Лимит тарифа', hint: 'Standard ≤ 20, Premium ≤ 50' },
    },
    modes: { create: 'Создание', edit: 'Редактирование', copy: 'Копирование' },
    statuses: { draft: 'Черновик', active: 'Активна', archived: 'В архиве' },
    steps: { parameters: 'Параметры', limits: 'Лимиты', review: 'Обзор' },
    plans: { standard: 'Standard', premium: 'Premium' },
    fixtures: {
      create: { label: 'Создать конфигурацию' },
      'edit-active': { label: 'Изменить активную конфигурацию' },
      'copy-active': {
        label: 'Скопировать активную конфигурацию',
        description: 'Копия становится новым черновиком.',
      },
      'over-limit': {
        label: 'Превышение лимита',
        description: 'Тариф Standard ограничивает лимит значением 20.',
      },
      archived: {
        label: 'Изменить архивную конфигурацию',
        description: 'Архивные записи доступны только для чтения.',
      },
    },
    issues: {
      'name-required': 'Укажите название.',
      'archived-readonly': 'Архивную конфигурацию нельзя изменить. Скопируйте её.',
      'limit-over-cap': 'Лимит превышает потолок выбранного тарифа.',
      'resources-over-limit': 'Ресурсы превышают лимит тарифа.',
      'usage-high': 'Использование выше 90% лимита.',
    },
    copySuffix: ' (копия)',
  },
  en: {
    fields: {
      mode: { label: 'Scenario' },
      status: { label: 'Source status' },
      step: { label: 'Requested step' },
      name: { label: 'Name' },
      plan: { label: 'Plan' },
      resources: { label: 'Resources' },
      limit: { label: 'Plan limit', hint: 'Standard ≤ 20, Premium ≤ 50' },
    },
    modes: { create: 'Create', edit: 'Edit', copy: 'Copy' },
    statuses: { draft: 'Draft', active: 'Active', archived: 'Archived' },
    steps: { parameters: 'Parameters', limits: 'Limits', review: 'Review' },
    plans: { standard: 'Standard', premium: 'Premium' },
    fixtures: {
      create: { label: 'Create a configuration' },
      'edit-active': { label: 'Edit an active configuration' },
      'copy-active': {
        label: 'Copy an active configuration',
        description: 'The copy becomes a new draft.',
      },
      'over-limit': {
        label: 'Over the limit',
        description: 'The standard plan caps the limit at 20.',
      },
      archived: {
        label: 'Edit an archived configuration',
        description: 'Archived records are read-only.',
      },
    },
    issues: {
      'name-required': 'Name is required.',
      'archived-readonly': 'An archived configuration cannot be edited. Copy it instead.',
      'limit-over-cap': 'The limit exceeds the cap of the selected plan.',
      'resources-over-limit': 'Resources exceed the plan limit.',
      'usage-high': 'Usage is above 90% of the limit.',
    },
    copySuffix: ' (copy)',
  },
};

export const PLAN_FORM_PREVIEW_LABELS: Readonly<Record<Locale, PlanFormPreviewLabels>> = {
  ru: {
    progress: 'Шаги формы',
    record: 'Запись к сохранению',
    id: 'ID',
    newRecord: 'новая',
    usage: 'Использование',
    states: { done: 'Готов', current: 'Текущий', locked: 'Закрыт' },
    ready: 'Можно сохранять',
    blocked: 'Исправьте ошибки, чтобы перейти дальше',
    pending: 'Заполните оставшиеся шаги',
  },
  en: {
    progress: 'Form steps',
    record: 'Record to save',
    id: 'ID',
    newRecord: 'new',
    usage: 'Usage',
    states: { done: 'Done', current: 'Current', locked: 'Locked' },
    ready: 'Ready to save',
    blocked: 'Fix the errors before moving on',
    pending: 'Complete the remaining steps',
  },
};

const RULE_SOURCE = {
  id: 'rule',
  label: 'planForm.utils.ts',
  code: [
    '{',
    '  code: PlanIssueCode.RESOURCES_OVER_LIMIT,',
    '  step: PlanFormStep.LIMITS,',
    "  field: 'resources',",
    '  severity: IssueSeverity.ERROR,',
    '  test: (values) => values.resources > values.limit,',
    '}',
  ].join('\n'),
};

export const PLAN_FORM_PRESENTATION: Readonly<Record<Locale, ExperimentPresentation>> = {
  ru: {
    title: 'Dynamic Form Engine',
    task: 'Превысьте лимит тарифа, затем исправьте значение и дойдите до шага обзора.',
    story: [
      'Шаги, зависимые правила и семантика копирования описаны в схеме.',
      'Межполевые инварианты проверяются перед каждым переходом между шагами.',
    ],
    sources: [RULE_SOURCE],
  },
  en: {
    title: 'Dynamic Form Engine',
    task: 'Exceed the plan limit, then fix it and reach the review step.',
    story: [
      'Steps, dependent rules and copy semantics are declared in a schema.',
      'Cross-field invariants are checked before every step transition.',
    ],
    sources: [RULE_SOURCE],
  },
};
