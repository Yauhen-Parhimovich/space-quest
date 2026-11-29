import type { Locale } from '@modules/content';
import type { ContractDriftPreviewLabels, ContractDriftTexts } from '@modules/contract-drift';
import type { ExperimentPresentation } from '@modules/lab';

/** Тексты песочницы Contract Drift; типизированы контрактом модуля, как в `labApiAdapter`. */
export const CONTRACT_DRIFT_TEXTS: Readonly<Record<Locale, ContractDriftTexts>> = {
  ru: {
    fields: {
      variant: { label: 'Ответ API' },
      mode: { label: 'Реакция клиента' },
      strict: { label: 'Строгий контракт', hint: 'Неизвестные ключи — нарушение' },
    },
    variants: {
      valid: 'Валидный ответ',
      'missing-field': 'Поле удалено',
      'wrong-type': 'Сменился тип',
      'enum-drift': 'Новое значение enum',
      'renamed-field': 'Поле переименовано',
      'extra-field': 'Добавлен ключ',
    },
    modes: { blocking: 'Блокировка', diagnostic: 'Диагностика' },
    fixtures: {
      valid: { label: 'Валидный ответ' },
      blocked: {
        label: 'Блокировка',
        description: 'Число стало строкой: ничего не показываем.',
      },
      diagnostic: {
        label: 'Диагностика',
        description: 'Новый статус: карточка работает, поле уходит в отчёт.',
      },
      renamed: {
        label: 'Переименованное поле',
        description: 'Одного поля нет, другое неизвестно.',
      },
      strict: { label: 'Строгий контракт', description: 'Лишний ключ нарушает контракт.' },
    },
    issues: {
      missing: 'Нет обязательного поля',
      invalid: 'Значение не соответствует контракту',
      unknown: 'Ключа нет в контракте',
    },
  },
  en: {
    fields: {
      variant: { label: 'API response' },
      mode: { label: 'Client reaction' },
      strict: { label: 'Strict contract', hint: 'Unknown keys are violations' },
    },
    variants: {
      valid: 'Valid response',
      'missing-field': 'Field removed',
      'wrong-type': 'Type changed',
      'enum-drift': 'New enum value',
      'renamed-field': 'Field renamed',
      'extra-field': 'Key added',
    },
    modes: { blocking: 'Blocking', diagnostic: 'Diagnostic' },
    fixtures: {
      valid: { label: 'Valid response' },
      blocked: { label: 'Blocked', description: 'A number became a string: nothing is shown.' },
      diagnostic: {
        label: 'Diagnostic',
        description: 'A new status: the card works, the field is reported.',
      },
      renamed: { label: 'Renamed field', description: 'One field is missing, one is unknown.' },
      strict: { label: 'Strict contract', description: 'An extra key breaks the contract.' },
    },
    issues: {
      missing: 'Required field is missing',
      invalid: 'Value does not match the contract',
      unknown: 'Key is not in the contract',
    },
  },
};

export const CONTRACT_DRIFT_PREVIEW_LABELS: Readonly<Record<Locale, ContractDriftPreviewLabels>> = {
  ru: {
    decisions: {
      accepted: 'Принят: ответ соответствует контракту',
      degraded: 'Частично: валидные поля показаны, нарушения в отчёте',
      blocked: 'Заблокирован: из ответа ничего не показано',
    },
    payload: 'Ответ',
    report: 'Отчёт о контракте',
    noProblems: 'Нарушений нет.',
    path: 'Путь',
    kind: 'Нарушение',
    expected: 'Ожидалось',
    received: 'Пришло',
    kinds: { missing: 'нет поля', invalid: 'неверное значение', unknown: 'лишний ключ' },
    fatal: 'фатально',
    card: 'Карточка заявки',
    fields: {
      id: 'ID',
      title: 'Заголовок',
      status: 'Статус',
      priority: 'Приоритет',
      createdAt: 'Создана',
    },
    fallback: 'недоступно',
    blocked: 'Карточка не строится: клиент не доверяет этому ответу.',
  },
  en: {
    decisions: {
      accepted: 'Accepted: the response matches the contract',
      degraded: 'Degraded: valid fields shown, violations reported',
      blocked: 'Blocked: nothing from the response is shown',
    },
    payload: 'Response',
    report: 'Contract report',
    noProblems: 'No violations.',
    path: 'Path',
    kind: 'Violation',
    expected: 'Expected',
    received: 'Received',
    kinds: { missing: 'missing', invalid: 'invalid', unknown: 'unknown key' },
    fatal: 'fatal',
    card: 'Ticket card',
    fields: {
      id: 'ID',
      title: 'Title',
      status: 'Status',
      priority: 'Priority',
      createdAt: 'Created',
    },
    fallback: 'unavailable',
    blocked: 'The card is not rendered: the client does not trust this response.',
  },
};

const SCHEMA_SOURCE = {
  id: 'schema',
  label: 'ticket.schema.ts',
  code: [
    'export const TicketSchema = v.object({',
    '  id: v.pipe(v.string(), v.nonEmpty()),',
    '  title: v.pipe(v.string(), v.nonEmpty()),',
    '  status: v.enum(TicketStatus),',
    '  priority: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(3)),',
    '  createdAt: v.pipe(v.string(), v.isoTimestamp()),',
    '});',
    'export type TicketDto = v.InferOutput<typeof TicketSchema>;',
    'export const TicketStrictSchema = v.strictObject(TicketSchema.entries);',
  ].join('\n'),
};

const CHECK_SOURCE = {
  id: 'check',
  label: 'contract.utils.ts',
  code: [
    '// Каждое поле — своей схемой из контракта: так известно, что можно показать.',
    'const result = v.safeParse(TicketSchema.entries[field], record[field]);',
    '// Весь ответ — только если нарушений нет (в строгом режиме и лишних ключей).',
    'const parsed = v.safeParse(strict ? TicketStrictSchema : TicketSchema, payload);',
  ].join('\n'),
};

export const CONTRACT_DRIFT_PRESENTATION: Readonly<Record<Locale, ExperimentPresentation>> = {
  ru: {
    title: 'Contract Drift',
    task: 'Сломайте ответ API и сравните блокировку с диагностикой.',
    story: [
      'Тип выводится из схемы, поэтому компилятор и проверка в рантайме не расходятся.',
      'Блокировка защищает данные; диагностика сохраняет работающий UI и делает дрейф видимым.',
    ],
    sources: [SCHEMA_SOURCE, CHECK_SOURCE],
  },
  en: {
    title: 'Contract Drift',
    task: 'Break the API response and compare blocking with diagnostic mode.',
    story: [
      'The type is inferred from the schema, so the compiler and the runtime check agree.',
      'Blocking protects data; diagnostic keeps the UI alive and makes drift visible.',
    ],
    sources: [SCHEMA_SOURCE, CHECK_SOURCE],
  },
};
